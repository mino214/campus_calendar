import { pool } from "../../../config/db";

// 컨트롤러로부터 받을 데이터 타입 (모든 속성은 선택사항)
interface ScheduleUpdateData {
  title?: string;
  memo?: string;
  startTime?: string;
  endTime?: string;
}

interface MemberUpdateData {
  userId: number;
}

/**
 * 그룹 일정을 수정하고, 참여 멤버를 완전히 교체합니다.
 * @param groupId 그룹 ID (검증용)
 * @param scheduleId 수정할 스케줄 ID
 * @param scheduleData 수정할 스케줄 데이터
 * @param members 새로운 멤버 목록
 * @returns {Promise<any>} 수정된 스케줄 객체
 */
export const updateGroupScheduleWithParticipants = async (
  groupId: number,
  scheduleId: number,
  scheduleData: ScheduleUpdateData,
  members: MemberUpdateData[]
): Promise<any> => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // 1. [검증] 이 스케줄이 해당 그룹에 속한 것이 맞는지 먼저 확인합니다.
    const checkQuery = 'SELECT id FROM group_schedules WHERE id = $1 AND group_id = $2';
    const checkResult = await client.query(checkQuery, [scheduleId, groupId]);

    if (checkResult.rowCount === 0) {
      // 일치하는 스케줄이 없으면 에러 발생 (트랜잭션 롤백됨)
      throw new Error('스케줄을 찾을 수 없거나 해당 그룹의 스케줄이 아닙니다.');
    }

    // 2. group_schedules 테이블 수정 (동적 쿼리)
    if (scheduleData && Object.keys(scheduleData).length > 0) {
      const updateFields: string[] = [];
      const values: any[] = [];

      let paramIndex = 1;
      
      if (scheduleData.title !== undefined) {
        updateFields.push(`title = $${paramIndex++}`);
        values.push(scheduleData.title);
      }

      if (scheduleData.memo !== undefined) {
        updateFields.push(`memo = $${paramIndex++}`);
        values.push(scheduleData.memo);
      }
      
      if (scheduleData.endTime !== undefined) {
        updateFields.push(`end_time = $${paramIndex++}`);
        values.push(scheduleData.endTime);
      }

      if (scheduleData.startTime) {
        updateFields.push(`start_time = $${paramIndex++}`);
        values.push(scheduleData.startTime);
        
        const date = new Date(scheduleData.startTime);
        const dayOfWeek = date.getDay() === 0 ? 6 : date.getDay() - 1;

        updateFields.push(`day_of_week = $${paramIndex++}`);
        values.push(dayOfWeek);
      }

      if (updateFields.length > 0) {
        values.push(scheduleId);

        const updateQuery = `UPDATE group_schedules SET ${updateFields.join(', ')} WHERE id = $${paramIndex}`;

        await client.query(updateQuery, values);
      }
    }
    
    // 3. [핵심] schedule_participants 테이블의 기존 멤버를 모두 삭제
    const deleteQuery = 'DELETE FROM schedule_participants WHERE group_schedule_id = $1';

    await client.query(deleteQuery, [scheduleId]);

    // 4. [핵심] 새로운 멤버 목록을 다시 추가 (Bulk Insert)
    if (members && members.length > 0) {
      const participantValues = members.map(member => `(${scheduleId}, ${member.userId})`).join(',');

      const insertQuery = `INSERT INTO schedule_participants (group_schedule_id, user_id) VALUES ${participantValues}`;

      await client.query(insertQuery);
    }

    await client.query('COMMIT');
    
    // 성공적으로 수정되었음을 알리기 위해 간단한 메시지나 수정된 객체 ID 반환
    return { scheduleId, message: "성공적으로 수정되었습니다." };

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error in updateGroupScheduleWithParticipants transaction:', error);
    throw error; // 에러를 다시 던져서 컨트롤러가 처리하도록 함
  } finally {
    client.release();
  }
};