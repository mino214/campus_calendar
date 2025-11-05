import { pool } from "../../config/db";

import { Schedule } from "../../type/dataTypes";

/**
 * 특정 사용자의 특정 날짜부터 1주일간의 모든 스케줄을 DB에서 조회합니다.
 * @param userId - 스케줄을 조회할 사용자의 ID
 * @param startTime - 조회 시작 날짜 (ISO 8601 형식의 문자열)
 * @returns {Promise<Schedule[]>} 1주일간의 스케줄 배열
 */
export const findSchedulesForWeek = async (userId: number, startTime: string): Promise<Schedule[]> => {
  // startTime은 'YYYY-MM-DD' 형식의 월요일 날짜로 가정
  
  const query = `
    (
      SELECT
        'personal' AS type,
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
        AND start_time >= $2::timestamptz
        AND start_time < ($2::timestamptz + interval '7 days')
    )
    
    UNION ALL
  
    (
      WITH week_dates AS (
        SELECT
          d::date AS specific_date,
          (EXTRACT(ISODOW FROM d) - 1) AS specific_dow
        FROM
          generate_series(
            $2::date,
            $2::date + interval '6 days',
            interval '1 day'
          ) AS d
      )
      SELECT
        'lecture' AS type,
        l.id,
        l.title,
        l.memo,
        (wd.specific_date + l.start_time) AS "startTime",
        (wd.specific_date + l.end_time) AS "endTime",
        l.day_of_week AS "dayOfWeek"
      FROM
        lectures AS l
      JOIN
        week_dates AS wd ON l.day_of_week = wd.specific_dow
      WHERE
        l.user_id = $1
        AND wd.specific_date BETWEEN l.repeat_start AND l.repeat_end
    )
    
    ORDER BY
      "startTime" ASC;
  `;

  const values = [userId, startTime];

  try {
    // 쿼리의 반환 타입으로 Schedule 인터페이스 지정
    const { rows } = await pool.query<Schedule>(query, values);
    return rows;
  } catch (error) {
    console.error('Error fetching schedules for week:', error);
    throw new Error('데이터베이스에서 주간 스케줄을 조회하는 중 오류가 발생했습니다.');
  }
};