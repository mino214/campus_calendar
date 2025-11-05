import { pool } from "../../config/db";

import { DaySchedule } from "../../type/dataTypes";

/**
 * @description 특정 날짜의 개인 일정과 그룹 일정을 모두 조회
 */
export const findSchedulesByDate = async ( userId:number, date:string): Promise<DaySchedule[]> => {

  // --- 1. 개인 일정 조회 쿼리 (기존 쿼리) ---
  const personalQuery = `
    SELECT
      id,
      title,
      memo,
      start_time AS "startTime",
      end_time AS "endTime",
      day_of_week AS "dayOfWeek"
    FROM
      personal_schedules
    WHERE
      user_id = $1
      AND start_time::date = $2::date;
  `;
  const personalPromise = pool.query(personalQuery, [userId, date]);


  // --- 2. 그룹 일정 조회 쿼리 (기존 쿼리) ---
  const groupQuery = `
    SELECT
      gs.id,
      gs.title,
      gs.memo,
      gs.start_time AS "startTime",
      gs.end_time AS "endTime",
      gs.day_of_week AS "dayOfWeek",
      g.name AS "groupName"
    FROM
      group_schedules AS gs
    JOIN
      group_members AS gm ON gs.group_id = gm.group_id
    JOIN
      groups AS g ON gs.group_id = g.id 
    WHERE
      gm.user_id = $1  
      AND gs.start_time::date = $2::date; 
  `;
  const groupPromise = pool.query(groupQuery, [userId, date]);

  // --- 3. (신규) 수업 일정 조회 쿼리 ---
  const lectureQuery = `
    SELECT
      id,
      title,
      memo,
      ($2::date + start_time) AS "startTime",
      ($2::date + end_time) AS "endTime",
      day_of_week AS "dayOfWeek"
    FROM
      lectures
    WHERE
      user_id = $1
      AND $2::date BETWEEN repeat_start AND repeat_end
      AND day_of_week = (EXTRACT(ISODOW FROM $2::date) - 1);
  `;
  const lecturePromise = pool.query(lectureQuery, [userId, date]);


  try {
    // --- 4. 세 쿼리를 병렬로 실행 ---
    const [personalResult, groupResult, lectureResult] = await Promise.all([
      personalPromise,
      groupPromise,
      lecturePromise  // 수업 일정 Promise 추가
    ]);

    // --- 5. (서버 로직) 'type' 필드 추가 및 데이터 가공 ---
    const personalSchedules = personalResult.rows.map(row => ({
      ...row,
      type: 'personal' as const, 
    }));

    const groupSchedules = groupResult.rows.map(row => ({
      ...row,
      type: 'group' as const, 
    }));

    // (신규) 수업 일정 가공
    const lectureSchedules = lectureResult.rows.map(row => ({
      ...row,
      type: 'lecture' as const, 
    }));

    // --- 6. 세 배열을 하나로 합치기 ---
    const allSchedules: DaySchedule[] = [
      ...personalSchedules, 
      ...groupSchedules,
      ...lectureSchedules // 수업 일정 추가
    ];

    // --- 7. (중요) 합친 배열을 startTime 기준으로 오름차순 정렬 ---
    allSchedules.sort((a, b) => {
      // startTime은 JS Date 객체로 파싱 가능한 timestamp 문자열
      return new Date(a.startTime).getTime() - new Date(b.startTime).getTime();
    });
    
    return allSchedules;

  } catch (error: any) {
    console.error('Error fetching all schedules:', error);
    throw new Error('Failed to fetch all schedules.');
  }
};

