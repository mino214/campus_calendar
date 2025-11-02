import { pool } from "../../config/db";

/**
 * 그룹에서 사용자를 제거합니다.
 * @param groupId - 그룹 ID
 * @param userId - 제거할 사용자의 ID
 * @returns {Promise<void>}
 */
export const removeSelfFromGroup = async (groupId: number, userId: number): Promise<void> => {
    const query = `
        DELETE FROM group_members
        WHERE group_id = $1 AND user_id = $2
    `;

    const values = [groupId, userId];

    try {
        await pool.query(query, values);
    } catch (error) {
        console.error('Error removing user from group:', error);
        throw new Error('데이터베이스에서 그룹에서 사용자를 제거하는 중 오류가 발생했습니다.');
    }
};