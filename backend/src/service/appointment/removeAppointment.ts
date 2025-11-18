import { pool } from "../../config/db";

import { DeleteResult } from "../../type/appointmentTypes";

/**
 * [Delete] 약속 삭제 (생성자 본인만 가능)
 */
export const removeAppointment = async (
  groupId: number,
  appointmentId: number,
  userId: number
): Promise<DeleteResult> => {
  
  // 1. 약속 존재 여부 및 생성자(creator_id) 확인
  const checkQuery = `
    SELECT creator_id 
    FROM appointments 
    WHERE id = $1 AND group_id = $2
  `;
  
  try {
    const checkRes = await pool.query(checkQuery, [appointmentId, groupId]);

    // 1-1. 약속이 없는 경우 (혹은 해당 그룹의 약속이 아님)
    if (checkRes.rows.length === 0) {
      return { success: false, error: 'NOT_FOUND' };
    }

    const appointment = checkRes.rows[0];

    // 1-2. 생성자 검증 (Creator Check) 🚨 필수 보안 로직
    // DB의 creator_id(bigint)와 userId(number) 비교
    if (Number(appointment.creator_id) !== userId) {
      return { success: false, error: 'FORBIDDEN' };
    }

    // 2. 약속 삭제
    // (DB 설정에 ON DELETE CASCADE가 걸려있다면 자식 데이터(후보, 알람)도 자동 삭제됨)
    // (만약 안 걸려있다면 여기서 트랜잭션으로 자식 테이블부터 지워야 함. 여기선 CASCADE 가정)
    const deleteQuery = `DELETE FROM appointments WHERE id = $1`;
    await pool.query(deleteQuery, [appointmentId]);

    return { success: true };

  } catch (error) {
    console.error("DB Error in removeAppointment:", error);
    return { success: false, error: 'DB_ERROR' };
  }
};