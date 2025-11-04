import { pool } from "../../config/db";
import { UserFriend } from "../../type/dataTypes";

/**
 * 주어진 사용자 ID의 친구 목록을 조회합니다.
 * @param userId - 사용자 ID
 * @returns {Promise<UserFriend[]>} 친구 목록
 */
export const getUserFriends = async (userId: number): Promise<UserFriend[]> => {
  const query = `
    SELECT u.id AS "friendId", u.nickname, u.profile_image AS "profileImage"
    FROM users u
    JOIN friendships f ON (u.id = f.user_id1 OR u.id = f.user_id2)
    WHERE ($1 = f.user_id1 OR $1 = f.user_id2) AND u.id != $1
  `;

  try {
    const result = await pool.query(query, [userId]);
    return result.rows;
  } catch (error) {
    console.error('Error fetching user friends:', error);
    throw new Error('데이터베이스에서 친구 목록을 조회하는 중 오류가 발생했습니다.');
  }
};