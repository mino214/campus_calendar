import { pool } from "../../config/db";
import { Alarm } from "../../type/dataTypes";

/**
 * 내가 속한 전체 그룹의 알람 목록을 조회하는 컨트롤러 함수
 */

export const getUserAlarms = async (userId: number): Promise<Alarm[]> => {
  const query = `
    SELECT a.id, a.type, a.group_id AS "groupId", a.appointment_id AS "appointmentId"
    FROM alarms a
    JOIN group_members gm ON a.group_id = gm.group_id
    WHERE gm.user_id = $1
    ORDER BY a.created_at DESC
  `;
  
  try {
    const result = await pool.query(query, [userId]);
    return result.rows;
  } catch (error) {
    console.error('Error fetching user alarms:', error);
    throw new Error('데이터베이스에서 사용자 알람을 조회하는 중 오류가 발생했습니다.');
  }
};
