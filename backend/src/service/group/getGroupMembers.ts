import { pool } from "../../config/db";
import { GroupMember } from "../../type/dataTypes";

/**
 * 그룹에 속한 멤버들의 목록을 조회합니다.
 * @param groupId - 그룹 ID
 * @returns {Promise<GroupMember[]>} 그룹 멤버 목록
 */
export const getGroupMembers = async (groupId: number): Promise<GroupMember[]> => {
    const query = `
        SELECT u.id AS "id", u.profile_image AS "profileImage", u.nickname
        FROM users u
        JOIN group_members gm ON u.id = gm.user_id
        WHERE gm.group_id = $1
    `;

    try {
        const result = await pool.query(query, [groupId]);
        return result.rows;
    } catch (error) {
        console.error('Error fetching group members:', error);
        throw new Error('데이터베이스에서 그룹 멤버를 조회하는 중 오류가 발생했습니다.');
    }
};