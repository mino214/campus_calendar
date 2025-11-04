import { pool } from "../../config/db";

/**
 * 특정 그룹에 댓글을 추가합니다.
 * @param groupId - 그룹 ID
 * @param userId - 댓글 작성자 사용자 ID
 * @param content - 댓글 내용
 * @returns {Promise<void>}
 */
export const addGroupComment = async (groupId: number, userId: number, content: string): Promise<void> => {
    const query = `
        INSERT INTO group_comments (group_id, user_id, content)
        VALUES ($1, $2, $3)
    `;

    const values = [groupId, userId, content];

    try {
        await pool.query(query, values);
    } catch (error) {
        console.error('Error adding group comment:', error);
        throw new Error('데이터베이스에 그룹 댓글을 추가하는 중 오류가 발생했습니다.');
    }
};