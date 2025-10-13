import { pool } from "../../config/db";

import { ScheduleCreateInput } from "../../type/dataTypes";
import { Schedule } from "../../type/dataTypes";

/**
 * 새로운 개인 일정을 데이터베이스에 생성합니다.
 * startTime을 기준으로 요일(월:0 ~ 일:6)을 계산하여 함께 저장합니다.
 * @param scheduleData - 생성할 스케줄 데이터
 * @returns {Promise<Schedule | null>} 생성된 스케줄 객체
 */
export const createSchedule = async (scheduleData: ScheduleCreateInput): Promise<Schedule | null> => {
  const { userId, startTime, endTime, title, memo } = scheduleData;

  // 1. [핵심] startTime으로 요일 계산하기
  const date = new Date(startTime);
  
  const jsDay = date.getDay(); // JavaScript의 getDay()는 일요일(0) ~ 토요일(6)을 반환

  // 요구사항(월:0 ~ 일:6)에 맞게 변환
  // 일요일(0)은 6으로, 월(1)~토(6)는 값에서 1을 빼줍니다.
  const dayOfWeek = jsDay === 0 ? 6 : jsDay - 1;

  // 2. DB에 데이터를 추가하는 SQL 쿼리
  // INSERT ... RETURNING * 구문은 새로 추가된 행의 모든 데이터를 반환해줍니다.
  const query = `
    INSERT INTO personal_Schedules (user_id, title, memo, start_time, end_time, day_of_week)
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING 
      id,
      title,
      memo,
      start_time AS "startTime",
      end_time AS "endTime",
      day_of_week AS "dayOfWeek";
  `;

  const values = [userId, title, memo, startTime, endTime, dayOfWeek];

  try {
    const { rows, rowCount } = await pool.query(query, values);

    if (rowCount === 0) {
      return null;
    }

    return rows[0]; // 새로 생성된 스케줄 객체를 반환
  } catch (error) {
    console.error('Error creating schedule:', error);
    throw new Error('데이터베이스에 스케줄을 생성하는 중 오류가 발생했습니다.');
  }
};