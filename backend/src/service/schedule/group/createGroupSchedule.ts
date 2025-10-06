import { pool } from "../../../config/db";

// 컨트롤러로부터 받을 데이터 타입 
interface ScheduleData {
  title: string;
  memo?: string;
  startTime: string;
  endTime: string;
}

interface MemberData {
  userId: number;
}

export const createGroupScheduleWithParticipants = async (
  groupId: number,
  scheduleData: ScheduleData,
  members: MemberData[]
): Promise<any> => {
  // 트랜잭션 만들어서 해야함 (일정생성, 참여멤버추가 두 작업을 하나로 묶음)
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // group_schedules 테이블에 일정 추가 
    const { title, memo, startTime, endTime } = scheduleData;
    const date = new Date(startTime);
    const dayOfWeek = date.getDay() === 0 ? 6 : date.getDay() - 1;

    const insertScheduleQuery = `
      INSERT INTO group_schedules (group_id, title, memo, start_time, end_time, day_of_week)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id, title, start_time AS "startTime";
    `;

    const scheduleResult = await client.query(insertScheduleQuery, [
      groupId, title, memo, startTime, endTime, dayOfWeek
    ]);

    const newSchedule = scheduleResult.rows[0];
    const newScheduleId = newSchedule.id;

    if(!newSchedule) {
      return null;
    }

    // schedule_participants 테이블에 멤버 추가 (멤버없는 일정추가 허용 상태)
    if (members && members.length > 0) {
      const participantValues = members.map(member => `(${newScheduleId}, ${member.userId})`).join(',');

      const insertParticipantsQuery = `
        INSERT INTO schedule_participants (group_schedule_id, user_id) VALUES ${participantValues};
      `;

      await client.query(insertParticipantsQuery);
    }
    
    await client.query('COMMIT');

    return newSchedule;

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error in createGroupScheduleWithParticipants transaction:', error);
    throw new Error('그룹 스케줄 생성 중 오류가 발생했습니다.');
  } finally {
    client.release();
  }
};