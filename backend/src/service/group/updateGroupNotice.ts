import { pool } from "../../config/db";

/**
 * 특정 그룹의 공지사항을 추가 또는 수정합니다.
 * @param groupId - 그룹 ID
 * @param content - 공지사항 내용
 * @returns {Promise<void>}
 */
export const updateGroupNotice = async (groupId: number, content: string): Promise<void> => {
  const checkQuery = `
    SELECT id
    FROM notices
    WHERE group_id = $1
  `;

  const insertNoticeQuery = `
    INSERT INTO notices (group_id, content)
    VALUES ($1, $2)
  `;

  const updateNoticeQuery = `
    UPDATE notices
    SET content = $2, created_at = NOW()
    WHERE group_id = $1
  `;

  const insertAlarmQuery = `
    INSERT INTO alarms (type, group_id, appointment_id)
    VALUES ('notice_changed', $1, NULL)
  `;

  try {
    const checkResult = await pool.query(checkQuery, [groupId]);

    if (checkResult.rows.length === 0) {
      // 공지사항이 존재하지 않으면 추가
      await pool.query(insertNoticeQuery, [groupId, content]);
    } else {
      // 공지사항이 존재하면 수정
      await pool.query(updateNoticeQuery, [groupId, content]);
    }

    // 알람 추가
    await pool.query(insertAlarmQuery, [groupId]);

  } catch (error) {
    console.error('Error updating group notice:', error);
    throw new Error('데이터베이스에서 그룹 공지사항을 추가/수정하는 중 오류가 발생했습니다.');
  }
};