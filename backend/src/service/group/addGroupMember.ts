import { pool } from "../../config/db";

/**
 * 그룹 멤버를 추가합니다.
 * @param groupId - 그룹 ID
 * @param memberId - 추가할 멤버의 사용자 ID
 * @returns {Promise<void>}
 */
export const addGroupMember = async (groupId: number, memberId: number): Promise<void> => {
    const query = `
        INSERT INTO group_members (group_id, user_id)
        VALUES ($1, $2)
    `;

    const values = [groupId, memberId];

    try {
        await pool.query(query, values);
    } catch (error) {
        console.error('Error adding group member:', error);
        throw new Error('데이터베이스에 그룹 멤버를 추가하는 중 오류가 발생했습니다.');
    }
};