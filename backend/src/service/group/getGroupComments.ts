import { pool } from "../../config/db";
import { GroupComment } from "../../type/dataTypes";

/**
 * 특정 그룹의 댓글 목록을 조회합니다.
 * @param groupId - 그룹 ID
 * @returns {Promise<GroupComment[]>} 그룹 댓글 목록
 */
export const getGroupComments = async (groupId: number): Promise<GroupComment[]> => {
    const query = `
        SELECT gc.id AS "id", gc.group_id AS "groupId", gc.user_id AS "userId", gc.content, u.nickname AS "userName"
        FROM group_comments gc
        LEFT JOIN users u ON gc.user_id = u.id
        WHERE gc.group_id = $1
        ORDER BY gc.created_at DESC
    `;

    try {
        const result = await pool.query(query, [groupId]);
        return result.rows;
    } catch (error) {
        console.error('Error fetching group comments:', error);
        throw new Error('데이터베이스에서 그룹 댓글을 조회하는 중 오류가 발생했습니다.');
    }
};
