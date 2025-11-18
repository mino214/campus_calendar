import { pool } from "../../config/db";

import { AppointmentDetailResponse } from "../../type/appointmentTypes";

/**
 * [Read] 약속 상세 정보와 후보들을 조회
 */
export const fetchAppointmentWithCandidates = async (
  groupId: number,
  appointmentId: number
): Promise<AppointmentDetailResponse | null> => {
  
  // 1. 약속 정보 + 작성자 닉네임 조회 (JOIN)
  // appointments 테이블과 users 테이블을 creator_id로 연결
  const appointmentQuery = `
    SELECT 
      a.title, 
      a.memo, 
      a.creator_id AS "creatorId", 
      u.nickname AS "creatorName"
    FROM appointments a
    JOIN users u ON a.creator_id = u.id
    WHERE a.id = $1 AND a.group_id = $2
  `;
  
  // 2. 약속 후보 목록 조회
  // start_time 기준으로 오름차순 정렬하여 보기 좋게 가져옴
  const candidatesQuery = `
    SELECT 
      id, 
      start_time AS "startTime", 
      end_time AS "endTime", 
      day_of_week AS "dayOfWeek"
    FROM appointment_candidates
    WHERE appointment_id = $1
    ORDER BY start_time ASC
  `;

  try {
    // 두 쿼리를 병렬로 실행하여 성능 최적화
    const [apptResult, candidatesResult] = await Promise.all([
      pool.query(appointmentQuery, [appointmentId, groupId]),
      pool.query(candidatesQuery, [appointmentId])
    ]);

    // 약속이 존재하지 않거나, 해당 그룹의 약속이 아닌 경우
    if (apptResult.rows.length === 0) {
      return null;
    }

    const apptData = apptResult.rows[0];
    const candidatesData = candidatesResult.rows;

    // 3. 응답 데이터 구조 조립
    const response: AppointmentDetailResponse = {
      appointment: {
        title: apptData.title,
        memo: apptData.memo,
        creatorId: Number(apptData.creatorId), // bigint -> number
        creatorName: apptData.creatorName,
      },
      candidates: candidatesData.map(row => ({
        id: Number(row.id), // bigint -> number
        startTime: row.startTime,
        endTime: row.endTime,
        dayOfWeek: row.dayOfWeek,
      }))
    };

    return response;

  } catch (error) {
    console.error("DB Error in fetchAppointmentWithCandidates:", error);
    throw error;
  }
};