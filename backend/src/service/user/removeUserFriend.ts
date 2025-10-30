import { pool } from "../../config/db";

/**
 * 주어진 사용자 ID에서 친구를 제거합니다.
 * @param userId - 사용자 ID
 * @param friendId - 제거할 친구의 사용자 ID
 * @returns {Promise<void>}
 */
export const removeUserFriend = async (userId: number, friendId: number): Promise<void> => {
    // userId와 friendId 중 더 작은 값을 user_id1로, 더 큰 값을 user_id2로 설정
    const user_id1 = Math.min(userId, friendId);
    const user_id2 = Math.max(userId, friendId);

    const query = `
        DELETE FROM friendships
        WHERE user_id1 = $1 AND user_id2 = $2
    `;

    try {
        await pool.query(query, [user_id1, user_id2]);
    } catch (error) {
        console.error('Error removing user friend:', error);
        throw new Error('데이터베이스에서 친구를 제거하는 중 오류가 발생했습니다.');
    }
};