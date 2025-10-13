import { pool } from "../../config/db";

/**
 * 특정 스케줄을 삭제합니다.
 * 요청한 사용자가 해당 스케줄의 소유자인지 반드시 확인합니다.
 * @param scheduleId - 삭제할 스케줄의 ID
 * @param userId - 요청을 보낸 사용자의 ID
 * @returns {Promise<number | null>} 삭제된 행의 개수 (0 또는 1)
 */
export const deleteSchedule = async (scheduleId: number, userId: number): Promise<number | null> => {
  // 1. [핵심] WHERE 절에 scheduleId와 userId를 모두 사용하여 권한을 확인합니다.
  const query = `
    DELETE FROM personal_Schedules
    WHERE id = $1 AND user_id = $2;
  `;

  const values = [scheduleId, userId];

  try {
    const { rowCount } = await pool.query(query, values);
    // rowCount는 실제로 삭제된 행의 개수를 반환합니다.
    // 삭제가 성공하면 1, 대상이 없거나 권한이 없으면 0이 됩니다.
    return rowCount;
  } catch (error) {
    console.error('Error deleting schedule:', error);
    throw new Error('데이터베이스에서 스케줄을 삭제하는 중 오류가 발생했습니다.');
  }
};