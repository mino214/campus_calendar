import { pool } from "../../config/db";

/**
 * 특정 그룹의 공지사항을 조회합니다.
 * @param groupId - 그룹 ID
 * @returns {Promise<string>} 그룹 공지사항
 */
export const getGroupNotice = async (groupId: number): Promise<string> => {
  const query = `
    SELECT content
    FROM notices
    WHERE group_id = $1
  `;

  try {
    const result = await pool.query(query, [groupId]);
    return result.rows[0]?.content || '';
  } catch (error) {
    console.error('Error fetching group notice:', error);
    throw new Error('데이터베이스에서 그룹 공지사항을 조회하는 중 오류가 발생했습니다.');
  }
};