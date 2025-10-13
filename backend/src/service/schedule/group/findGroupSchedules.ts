import { pool } from "../../../config/db";

import { Schedule } from "../../../type/dataTypes";

/**
 * 특정 그룹의 정보와 1주일간의 스케줄을 함께 조회합니다.
 * @param groupId - 조회할 그룹의 ID
 * @param startTime - 조회 시작 날짜 (YYYY-MM-DD 형식의 문자열)
 * @returns {Promise<Schedule[]>} 그룹 정보와 스케줄 목록이 담긴 객체, 혹은 그룹이 없으면 null
 */
export const findGroupSchedulesForWeek = async (groupId: number, startTime: string): Promise<Schedule[]> => {

  // 해당 그룹의 스케줄 목록을 조회합니다. (users 테이블과의 JOIN 제거)
  const query = `
    SELECT
      id,
      title,
      memo,
      start_time AS "startTime",
      end_time AS "endTime",
      day_of_week AS "dayOfWeek"
    FROM
      group_Schedules
    WHERE
      group_id = $1 
      AND start_time >= $2::timestamptz
      AND start_time < ($2::timestamptz + interval '7 days')
    ORDER BY
      "startTime" ASC;
  `;

  const values = [groupId, startTime]

  try {
    const { rows } = await pool.query<Schedule>(query, values);
    return rows;
  } catch (error) {
    console.error('Error fetching schedules for week:', error);
    throw new Error('데이터베이스에서 주간 스케줄을 조회하는 중 오류가 발생했습니다.');
  }
};