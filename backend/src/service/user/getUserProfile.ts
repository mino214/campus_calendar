import { pool } from '../../config/db';
import { UserProfile } from '../../type/dataTypes';

/**
* 사용자 ID를 이용해 프로필 정보를 조회합니다.
* @param userId - 사용자 ID
* @returns 조회된 사용자 프로필 정보 또는 null
*/
export const getUserProfile = async (userId: number): Promise<UserProfile | null> => {
  const query = `
    SELECT nickname, email, profile_image as "profileImage"
    FROM users
    WHERE id = $1
  `;

  const result = await pool.query(query, [userId]);

  if (result.rows.length === 0) {
    return null; // 사용자를 찾지 못한 경우
  }

    return result.rows[0];
};