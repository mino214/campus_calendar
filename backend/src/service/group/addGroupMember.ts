import { pool } from "../../config/db";

/**
 * 그룹 멤버를 추가합니다.
 * @param groupId - 그룹 ID
 * @param memberId - 추가할 멤버의 사용자 ID
 * @returns {Promise<void>}
 */

/*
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
}; */

export const addGroupMembers = async (groupId: number, memberIds: number[]) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const insertQuery = `
      INSERT INTO group_members (group_id, user_id)
      VALUES ($1, $2)
      ON CONFLICT DO NOTHING;
    `;

    for (const memberId of memberIds) {
      await client.query(insertQuery, [groupId, memberId]);
    }

    await client.query("COMMIT");

  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Error inserting group members:", error);
    throw error;

  } finally {
    client.release();
  }
};