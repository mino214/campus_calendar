import { pool } from "../../config/db";

/**
 * 특정 그룹의 댓글을 삭제합니다.
 * @param groupId - 그룹 ID
 * @param commentId - 댓글 ID
 * @param userId - 댓글 작성자 사용자 ID
 * @returns {Promise<void>}
 */
export const deleteGroupComment = async (
    groupId: number,
    commentId: number,
    userId: number
): Promise<void> => {
    const query = `
        DELETE FROM group_comments
        WHERE id = $1 AND group_id = $2 AND user_id = $3
    `;

    const values = [commentId, groupId, userId];

    try {
        const result = await pool.query(query, values);
        if (result.rowCount === 0) {
            throw new Error('댓글을 찾을 수 없거나 삭제 권한이 없습니다.');
        }
    } catch (error) {
        console.error('Error deleting group comment:', error);
        throw new Error('데이터베이스에서 그룹 댓글을 삭제하는 중 오류가 발생했습니다.');
    }
};