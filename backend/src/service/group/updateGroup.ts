import { pool } from "../../config/db";

/**
 * 주어진 그룹 ID의 정보를 업데이트합니다.
 * @param groupId - 그룹 ID
 * @param groupData - 업데이트할 그룹 데이터
 * @returns {Promise<void>}
 */
export const updateGroup = async (
  groupId: number,
  groupData: {
    name?: string;
    description?: string;
    profileImage?: string;
  }
): Promise<void> => {
  const { name, description, profileImage } = groupData;

  const query = `
    UPDATE groups
    SET
      name = COALESCE($1, name),
      description = COALESCE($2, description),
      profile_image = COALESCE($3, profile_image)
    WHERE id = $4
  `;

  const values = [name || null, description || null, profileImage || null, groupId];

  try {
    await pool.query(query, values);
  } catch (error) {
    console.error('Error updating group:', error);
    throw new Error('데이터베이스에서 그룹 정보를 업데이트하는 중 오류가 발생했습니다.');
  }
};
