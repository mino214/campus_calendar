import { pool } from "../../config/db";

/**
 * 주어진 사용자 ID에 친구를 추가합니다.
 * @param userId - 사용자 ID
 * @param friendId - 추가할 친구의 사용자 ID
 * @returns {Promise<void>}
 */
export const addUserFriend = async (userId: number, friendId: number): Promise<void> => {
    // userId와 friendId 중 더 작은 값을 user_id1로, 더 큰 값을 user_id2로 설정
    const user_id1 = Math.min(userId, friendId);
    const user_id2 = Math.max(userId, friendId);

    const query = `
        INSERT INTO friendships (user_id1, user_id2)
        VALUES ($1, $2)
        ON CONFLICT (user_id1, user_id2) DO NOTHING
    `;

    try {
        await pool.query(query, [user_id1, user_id2]);
    } catch (error) {
        console.error('Error adding user friend:', error);
        throw new Error('데이터베이스에 친구를 추가하는 중 오류가 발생했습니다.');
    }
};