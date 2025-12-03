import { pool } from "../../config/db";

import { ConfirmResult } from "../../type/appointmentTypes";

/**
 * [Service] 약속 확정 및 그룹 일정 생성
 * 1. 권한 확인 (Creator 본인인지)
 * 2. 약속 정보(제목, 메모) + 선택된 후보 정보(시간, 요일) 조회
 * 3. 그룹 일정 테이블에 INSERT
 * 4. 알림 생성
 */

/*
export const confirmAppointment = async (
  groupId: number,
  appointmentId: number,
  userId: number,
  candidateId: number // [중요] 사용자가 선택한 후보 ID
): Promise<ConfirmResult> => {
  
  const client = await pool.connect();

  try {
    await client.query('BEGIN'); // 트랜잭션 시작

    // 1. 약속 정보 조회 (제목, 메모 가져오기 위함) + 생성자 검증
    const apptQuery = `
      SELECT title, memo, creator_id 
      FROM appointments 
      WHERE id = $1 AND group_id = $2
    `;
    const apptRes = await client.query(apptQuery, [appointmentId, groupId]);

    if (apptRes.rows.length === 0) {
      await client.query('ROLLBACK');
      throw new Error("FORBIDDEN");
      //return { success: false, error: 'NOT_FOUND' };
    }

    const appointment = apptRes.rows[0];

    // 권한 체크: 요청자(userId)가 생성자(creator_id)와 같은지 확인
    if (Number(appointment.creator_id) !== Number(userId)) {
      await client.query('ROLLBACK');
      return { success: false, error: 'FORBIDDEN' };
    }

    // 2. 선택된 후보(Candidate) 정보 조회 (시간, 요일 가져오기 위함)
    const candQuery = `
      SELECT start_time, end_time, day_of_week
      FROM appointment_candidates
      WHERE id = $1 AND appointment_id = $2
    `;
    const candRes = await client.query(candQuery, [candidateId, appointmentId]);

    if (candRes.rows.length === 0) {
      await client.query('ROLLBACK');
      return { success: false, error: 'NOT_FOUND' }; // 해당 약속에 존재하지 않는 후보일 경우
    }

    const selectedCandidate = candRes.rows[0];

    // 3. [핵심] 정보 합치기 -> 그룹 일정(group_schedules) 생성
    // Appointment(제목, 메모) + Candidate(시간, 요일)
    const insertScheduleQuery = `
      INSERT INTO group_schedules 
        (group_id, title, memo, start_time, end_time, day_of_week)
      VALUES 
        ($1, $2, $3, $4, $5, $6)
      RETURNING id
    `;
    
    const scheduleRes = await client.query(insertScheduleQuery, [
      groupId,
      appointment.title,            // 약속 테이블에서 가져옴
      appointment.memo,             // 약속 테이블에서 가져옴
      selectedCandidate.start_time, // 후보 테이블에서 가져옴
      selectedCandidate.end_time,   // 후보 테이블에서 가져옴
      selectedCandidate.day_of_week // 후보 테이블에서 가져옴
    ]);
    
    const newScheduleId = scheduleRes.rows[0].id;

    // 4. 알람(alarms) 추가 (type: 'appointment_confirmed')
    const insertAlarmQuery = `
      INSERT INTO alarms (type, group_id, appointment_id)
      VALUES ($1, $2, $3)
    `;
    await client.query(insertAlarmQuery, ['appointment_confirmed', groupId, appointmentId]);
    
    await client.query('COMMIT'); // 트랜잭션 반영

    return { success: true, scheduleId: newScheduleId };

  } catch (error) {
    await client.query('ROLLBACK');
    console.error("DB Error in confirmAppointment:", error);
    return { success: false, error: 'DB_ERROR' };
  } finally {
    client.release();
  }
}; */

export const confirmAppointment = async (
  groupId: number,
  appointmentId: number,
  userId: number,
  candidateId: number
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 약속 조회
    const appt = await client.query(
      `SELECT title, memo, creator_id
       FROM appointments
       WHERE id = $1 AND group_id = $2`,
      [appointmentId, groupId]
    );

    if (appt.rowCount === 0) throw new Error("NOT_FOUND");

    if (Number(appt.rows[0].creator_id) !== Number(userId))
      throw new Error("FORBIDDEN");

    // 후보 조회
    const cand = await client.query(
      `SELECT start_time, end_time, day_of_week
       FROM appointment_candidates
       WHERE id = $1 AND appointment_id = $2`,
      [candidateId, appointmentId]
    );

    if (cand.rowCount === 0) throw new Error("NOT_FOUND");

    const schedule = await client.query(
      `INSERT INTO group_schedules 
        (group_id, title, memo, start_time, end_time, day_of_week)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id`,
      [
        groupId,
        appt.rows[0].title,
        appt.rows[0].memo,
        cand.rows[0].start_time,
        cand.rows[0].end_time,
        cand.rows[0].day_of_week,
      ]
    );

    await client.query("COMMIT");

    return { scheduleId: schedule.rows[0].id };

  } catch (e) {
    await client.query("ROLLBACK");
    throw e; // <-- 핵심
  } finally {
    client.release();
  }
};