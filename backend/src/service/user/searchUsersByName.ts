import { pool } from '../../config/db';
import { UserSearchResult } from '../../type/dataTypes';

/**
 * userName을 포함한 nickname을 가진 사용자들을 검색합니다.
 * @param userName - 검색할 사용자 이름
 * @returns {Promise<UserSearchResult[]>} 검색된 사용자 목록
 */
export const searchUsersByName = async (userId: number, userName: string): Promise<UserSearchResult[]> => {
    const query = `
        SELECT id AS "userId", nickname, email, profile_image AS "profileImage"
        FROM users
        WHERE nickname ILIKE $1 AND id != $2
    `;

    const values = [`%${userName}%`, userId];

    try {
        const result = await pool.query(query, values);
        
        const users: UserSearchResult[] = [];
        for (const row of result.rows) {
            // N+1문제, 이 경우 각 행마다 쿼리문을 날리기때문에 굉장히 비효율적일 수 있음 / 추후 수정 할지 결정
            const isFriend = await checkFriendship(userId, row.userId);
            if (!isFriend) {
                users.push({
                    userId: row.userId,
                    userName: row.nickname,
                    email: row.email,
                    profileImage: row.profileImage
                });
            }
        }

        return users;
    } catch (error) {
        console.error('Error searching users by name:', error);
        throw new Error('데이터베이스에서 사용자 검색 중 오류가 발생했습니다.');
    }
};

/* 친구관계(friendships)인지 확인한후 이미 친구인 경우에는 제외해야 함 */
const checkFriendship = async (userId1: number, userId2: number): Promise<boolean> => {
    const id1 = Math.min(userId1, userId2);
    const id2 = Math.max(userId1, userId2);

    const query = `
        SELECT COUNT(*) AS count
        FROM friendships
        WHERE user_id1 = $1 AND user_id2 = $2
    `;

    try {
        const result = await pool.query(query, [id1, id2]);
        const count = parseInt(result.rows[0].count, 10);
        return count > 0;
    } catch (error) {
        console.error('Error checking friendship:', error);
        throw new Error('데이터베이스에서 친구 관계 확인 중 오류가 발생했습니다.');
    }
};
