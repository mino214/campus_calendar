import { pool } from "../../config/db";
import { UserGroup } from "../../type/dataTypes";

/**
 * 사용자가 속한 그룹 목록을 조회하는 서비스 함수
 */ 
// g.profile_image_url -> g.profile_image로 변경
export const getUserGroups = async (userId: number): Promise<UserGroup[]> => {
    const query = `
        SELECT g.id AS "groupId", g.name AS "groupName", g.profile_image AS "profileImage",  g.description AS "description"
        FROM groups g
        JOIN group_members gm ON g.id = gm.group_id
        WHERE gm.user_id = $1
    `;

    try {
        const result = await pool.query(query, [userId]);
        return result.rows;
    } catch (error) {
        console.error('Error fetching user groups:', error);
        throw new Error('데이터베이스에서 사용자 그룹을 조회하는 중 오류가 발생했습니다.');
    }
};