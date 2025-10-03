import { pool } from "../../config/db";

import { Schedule } from "../../type/dataTypes";

/**
 * 특정 사용자의 특정 날짜에 해당하는 모든 스케줄을 DB에서 조회합니다.
 * @param userId - 스케줄을 조회할 사용자의 ID
 * @param date - 조회할 날짜 (YYYY-MM-DD 형식의 문자열)
 * @returns {Promise<Schedule[]>} 해당 날짜의 스케줄 배열
 */
export const findSchedulesByDate = async (userId: number, date: string): Promise<Schedule[]> => {
  const query = `
    SELECT
      id,
      title,
      memo,
      start_time AS "startTime",
      end_time AS "endTime",
      day_of_week AS "dayOfWeek"
    FROM
      personal_schedules
    WHERE
      user_id = $1
      AND start_time::date = $2::date
    ORDER BY
      start_time ASC;
  `;

  // start_time::date = $2::date
  // -> timestamptz 타입인 start_time을 date 타입으로 변환하여
  //    시간을 무시하고 날짜 부분만 비교합니다.

  const values = [userId, date];

  try {
    const { rows } = await pool.query<Schedule>(query, values);
    return rows;
  } catch (error) {
    console.error('Error fetching schedules by date:', error);
    // 실제 프로덕션 환경에서는 더 정교한 로깅 라이브러리 (e.g., Winston) 사용을 권장합니다.
    throw new Error('데이터베이스에서 스케줄을 조회하는 중 오류가 발생했습니다.');
  }
};



/**
 * 특정 사용자의 특정 날짜부터 1주일간의 모든 스케줄을 DB에서 조회합니다.
 * @param userId - 스케줄을 조회할 사용자의 ID
 * @param startTime - 조회 시작 날짜 (ISO 8601 형식의 문자열)
 * @returns {Promise<any[]>} 1주일간의 스케줄 배열
 */
export const findSchedulesForWeek = async (userId: number, startTime: string): Promise<Schedule[]> => {
  // PostgreSQL의 간격(interval) 문법을 사용하여 1주일 범위를 지정합니다.
  // start_time < 시작시간 + 7일: 시작일을 포함하여 총 7일간의 데이터를 정확히 가져옵니다.
  const query = `
    SELECT
      id,
      title,
      memo,
      start_time AS "startTime",
      end_time AS "endTime",
      day_of_week AS "dayOfWeek"
    FROM
      personalSchedules
    WHERE
      user_id = $1
      AND start_time >= $2::timestamptz
      AND start_time < ($2::timestamptz + interval '7 days')
    ORDER BY
      startTime ASC;
  `;

  const values = [userId, startTime];

  try {
    const { rows } = await pool.query(query, values);
    return rows;
  } catch (error) {
    console.error('Error fetching schedules for week:', error);
    throw new Error('데이터베이스에서 주간 스케줄을 조회하는 중 오류가 발생했습니다.');
  }
};