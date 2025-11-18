import { PoolClient } from "pg";
import { SavedCandidate, SaveDataParams } from "../../../type/appointmentTypes";

export const saveAppointmentData = async (
  client: PoolClient, 
  params: SaveDataParams
): Promise<SavedCandidate[]> => {
  const { groupId, creatorId, title, memo, candidates } = params;

  // 1. 약속(appointments) 테이블 생성
  const insertApptQuery = `
    INSERT INTO appointments (group_id, creator_id, title, memo)
    VALUES ($1, $2, $3, $4)
    RETURNING id
  `;
  const apptResult = await client.query(insertApptQuery, [groupId, creatorId, title, memo]);
  const appointmentId = apptResult.rows[0].id;

  // 2. 약속 후보(appointment_candidates) 테이블 생성 (reason 추가됨)
  // RETURNING id를 통해 생성된 candidateId를 받아옵니다.
  const insertCandidateQuery = `
    INSERT INTO appointment_candidates 
      (appointment_id, start_time, end_time, day_of_week, reason)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING id
  `;

  const resultCandidates: SavedCandidate[] = [];

  for (const cand of candidates) {
    const startTime = new Date(cand.startTime);
    
    // 요일 계산 (월=0 ~ 일=6)
    // JS: 일=0, 월=1, ..., 토=6
    const jsDay = startTime.getDay(); 
    const dayOfWeek = (jsDay + 6) % 7; 

    // DB Insert
    const res = await client.query(insertCandidateQuery, [
      appointmentId,
      cand.startTime,
      cand.endTime,
      dayOfWeek,
      cand.reason // AI가 준 reason 저장
    ]);

    // 생성된 ID 추출
    const candidateId = res.rows[0].id;

    // 반환할 결과 배열에 추가
    resultCandidates.push({
      candidateId: Number(candidateId), // bigint -> number 변환
      startTime: cand.startTime, // ISO String 그대로 반환하거나 Date객체로 반환
      endTime: cand.endTime,
      dayOfWeek: dayOfWeek,
      reason: cand.reason
    });
  }

  // 3. 알림(alarms) 테이블 생성
  const insertAlarmQuery = `
    INSERT INTO alarms (type, group_id, appointment_id)
    VALUES ($1, $2, $3)
  `;
  await client.query(insertAlarmQuery, ['appointment_created', groupId, appointmentId]);

  // 저장된 후보 리스트 반환
  return resultCandidates;
};