import { pool } from "../../../config/db";

/**
 * 그룹 스케줄을 삭제합니다. (인증 없이)
 * @param scheduleId - 삭제할 스케줄의 ID
 * @param groupId - 해당 스케줄이 속한 그룹의 ID (검증용)
 * @returns {Promise<number | null>} 삭제된 행의 개수 (0 또는 1)
 */
export const deleteGroupSchedule = async (scheduleId: number, groupId: number): Promise<number | null> => {
  // WHERE 절에서 user_id 검증 로직 제거
  const query = `
    DELETE FROM group_schedules
    WHERE id = $1 AND group_id = $2;
  `;

  const values = [scheduleId, groupId];

  try {
    const { rowCount } = await pool.query(query, values);
    return rowCount;
  } catch (error) {
    console.error('Error deleting group schedule:', error);
    throw new Error('데이터베이스에서 그룹 스케줄을 삭제하는 중 오류가 발생했습니다.');
  }
};