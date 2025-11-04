import { pool } from "../../config/db";

/**
 * 특정 그룹의 댓글을 수정합니다.
 * @param groupId - 그룹 ID
 * @param commentId - 댓글 ID
 * @param userId - 댓글 작성자 사용자 ID
 * @param content - 수정할 댓글 내용
 * @returns {Promise<void>}
 */
export const updateGroupComment = async (
    groupId: number,
    commentId: number,
    userId: number,
    content: string
): Promise<void> => {
    const query = `
        UPDATE group_comments
        SET content = $1, updated_at = NOW()
        WHERE id = $2 AND group_id = $3 AND user_id = $4
    `;

    const values = [content, commentId, groupId, userId];

    try {
        const result = await pool.query(query, values);
        if (result.rowCount === 0) {
            throw new Error('댓글을 찾을 수 없거나 수정 권한이 없습니다.');
        }
    } catch (error) {
        console.error('Error updating group comment:', error);
        throw new Error('데이터베이스에서 그룹 댓글을 수정하는 중 오류가 발생했습니다.');
    }
};