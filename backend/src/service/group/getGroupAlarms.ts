import { pool } from "../../config/db";
import { Alarm } from "../../type/dataTypes";

/**
 * 특정 그룹의 알람 목록을 조회합니다.
 * @param groupId - 그룹 ID
 * @returns {Promise<Alarm[]>} 그룹 알람 목록
 */
export const getGroupAlarms = async (groupId: number): Promise<Alarm[]> => {
  const query = `
    SELECT id, type, group_id AS "groupId", appointment_id AS "appointmentId"
    FROM alarms
    WHERE group_id = $1
    ORDER BY created_at DESC
  `;

  try {
    const result = await pool.query(query, [groupId]);
    return result.rows;
  } catch (error) {
    console.error('Error fetching group alarms:', error);
    throw new Error('데이터베이스에서 그룹 알람을 조회하는 중 오류가 발생했습니다.');
  }
};