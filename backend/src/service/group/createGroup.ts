import { pool } from "../../config/db";

/**
 * 새로운 그룹을 생성합니다.
 */

export const createGroup = async (groupData: {
  name: string;
  description?: string;
  profileImage?: string;
}): Promise<any> => {
    const { name, description, profileImage } = groupData;

    const query = `
        INSERT INTO groups (name, description, profile_image)
        VALUES ($1, $2, $3)
        RETURNING id;
    `;

    const values = [name, description || null, profileImage || null];

    try {
        const result = await pool.query(query, values);
        return result.rows[0]; // 생성된 그룹의 ID 반환
    } catch (error) {
        console.error('Error creating group:', error);
        throw new Error('데이터베이스에 그룹을 생성하는 중 오류가 발생했습니다.');
    }
};
