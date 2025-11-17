import { pool } from "../../config/db";

export const createGroup = async (
  userId: number,
  groupData: {
    name: string;
    description?: string;
    profileImage?: string;
  }
): Promise<any> => {
  const { name, description, profileImage } = groupData;

  const client = await pool.connect();

  try {
    await client.query("BEGIN"); // 트랜잭션 시작

    // 1) groups 테이블에 넣기
    const groupInsertQuery = `
      INSERT INTO groups (name, description, profile_image)
      VALUES ($1, $2, $3)
      RETURNING id;
    `;

    const { rows } = await client.query(groupInsertQuery, [
      name,
      description || null,
      profileImage || null,
    ]);

    const groupId = rows[0].id;

    // 2) group_members 테이블에 생성한 사람 본인을 추가
    const memberInsertQuery = `
      INSERT INTO group_members (group_id, user_id)
      VALUES ($1, $2)
    `;

    await client.query(memberInsertQuery, [groupId, userId]);

    await client.query("COMMIT");

    return { groupId };
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Error creating group:", error);
    throw new Error("데이터베이스에 그룹을 생성하는 중 오류가 발생했습니다.");
  } finally {
    client.release();
  }
};