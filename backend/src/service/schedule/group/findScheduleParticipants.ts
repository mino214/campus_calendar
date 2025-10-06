import { pool } from "../../../config/db";

/**
 * 특정 그룹 일정에 참여하는 모든 사용자의 목록을 조회합니다.
 * @param scheduleId - 조회할 그룹 일정의 ID
 * @param groupId - 해당 일정이 속한 그룹의 ID (검증용)
 * @returns {Promise<any[] | null>} 참여자 목록 배열 ({ userId, nickname })
 */
export const findScheduleParticipants = async (scheduleId: number, groupId: number): Promise<any[] | null> => {
  // [핵심] 3개의 테이블을 JOIN하여 필요한 정보를 한 번에 가져옵니다.
  const query = `
    SELECT
      u.id AS "userId",
      u.nickname AS "userName"
    FROM
      group_schedules gs
    INNER JOIN
      schedule_participants sp ON gs.id = sp.group_schedule_id
    INNER JOIN
      users u ON sp.user_id = u.id
    WHERE
      gs.id = $1 AND gs.group_id = $2 -- scheduleId와 groupId가 모두 일치하는지 검증
    ORDER BY
      u.nickname ASC; -- 이름순으로 정렬
  `;

  const values = [scheduleId, groupId];

  try {
    const { rows, rowCount } = await pool.query(query, values);
  
    if(rowCount === 0) {
      return null;
    }

    return rows;
  } catch (error) {
    console.error('Error fetching schedule participants:', error);
    throw new Error('데이터베이스에서 일정 참여자 목록을 조회하는 중 오류가 발생했습니다.');
  }
};