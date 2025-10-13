import { pool } from "../../config/db";

import { ScheduleUpdateInput } from "../../type/dataTypes";
import { Schedule } from "../../type/dataTypes";

/**
 * 특정 스케줄을 수정합니다.
 * 요청한 사용자가 해당 스케줄의 소유자인지 반드시 확인합니다.
 * @param scheduleId - 수정할 스케줄의 ID
 * @param userId - 요청을 보낸 사용자의 ID
 * @param updateData - 수정할 데이터 객체
 * @returns {Promise<Schedule | null>} 수정된 스케줄 객체, 혹은 권한이 없거나 스케줄이 없으면 null
 */
export const updateSchedule = async (
  scheduleId: number,
  userId: number,
  updateData: ScheduleUpdateInput
): Promise<Schedule | null> => {

  const updateFields: string[] = [];
  const values: any[] = [];

  let paramIndex = 1;

  // 1. [핵심] 동적으로 UPDATE할 필드와 값을 구성합니다.
  if (updateData.title !== undefined) {
    updateFields.push(`title = $${paramIndex++}`);
    values.push(updateData.title);
  }

  if (updateData.memo !== undefined) {
    updateFields.push(`memo = $${paramIndex++}`);
    values.push(updateData.memo);
  }

  if (updateData.endTime !== undefined) {
    updateFields.push(`end_time = $${paramIndex++}`);
    values.push(updateData.endTime);
  }

  // startTime이 변경되면, dayOfWeek도 다시 계산해서 업데이트해야 합니다.
  if (updateData.startTime !== undefined) {
    updateFields.push(`start_time = $${paramIndex++}`);
    values.push(updateData.startTime);
    
    // startTime의 날짜에 맞는 요일 변환 (월:0 ~ 일:6)
    const date = new Date(updateData.startTime);
    const jsDay = date.getDay();
    const dayOfWeek = jsDay === 0 ? 6 : jsDay - 1;

    updateFields.push(`day_of_week = $${paramIndex++}`);
    values.push(dayOfWeek);
  }

  // 업데이트할 내용이 없으면 쿼리를 실행하지 않고 종료
  if (updateFields.length === 0) {
    throw new Error('수정할 내용이 없습니다.');
  }

  // 2. [핵심] WHERE 절에 scheduleId와 userId를 모두 사용하여 권한을 확인합니다.
  values.push(scheduleId, userId);
  const setClause = updateFields.join(', ');
  
  const query = `
    UPDATE personal_Schedules
    SET ${setClause}
    WHERE id = $${paramIndex++} AND user_id = $${paramIndex++}
    RETURNING
      id,
      title,
      memo,
      start_time AS "startTime",
      end_time AS "endTime",
      day_of_week AS "dayOfWeek";
  `;

  try {
    const { rows, rowCount } = await pool.query(query, values);

    // rowCount가 0이면, 해당 스케줄이 없거나 사용자가 소유자가 아님을 의미
    if (rowCount === 0) {
      return null;
    }
    
    return rows[0];
  } catch (error) {
    console.error('Error updating schedule:', error);
    throw new Error('데이터베이스에서 스케줄을 수정하는 중 오류가 발생했습니다.');
  }
};