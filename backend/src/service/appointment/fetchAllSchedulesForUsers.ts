import { pool } from "../../config/db";

// --- 1. 타입 정의 ---

/**
 * DB에서 조회한 '수업' 정보 (camelCase)
 * 'time' -> 'hh:mi' (요청사항 반영)
 * 'date' -> 'yyyy-mm-dd' (요청사항 반영)
 */
interface LectureFromDB {
  id: number;
  userId: number;
  startTime: string;   // 'hh:mi'
  endTime: string;     // 'hh:mi'
  dayOfWeek: number;   // 0(월) ~ 6(일) (요청사항 반영)
  repeatStart: string; // 'yyyy-mm-dd'
  repeatEnd: string;   // 'yyyy-mm-dd'
}

/**
 * DB에서 조회한 '개인/그룹 일정' 정보 (camelCase)
 * 'timestamptz' -> Date 객체
 */
interface BaseScheduleFromDB {
  userId: number;
  startTime: Date;
  endTime: Date;
}

/**
 * 모든 일정을 통일시킬 표준 형식
 */
export interface Schedule {
  userId: number;
  startTime: Date; // Full ISO Date 객체 (UTC 기준)
  endTime: Date;   // Full ISO Date 객체 (UTC 기준)
}

// --- 2. 메인 로직 함수 (Exported) ---

/**
 * 지정된 유저들의 탐색 범위 내 모든 일정을 가져와 표준 형식으로 반환합니다.
 * @param userIds - 일정을 조회할 유저 ID 배열 (members)
 * @param searchStart - 탐색 시작 날짜 (Date 객체)
 * @param searchEnd - 탐색 종료 날짜 (Date 객체)
 * @returns 표준 Schedule 객체 배열
 */
export const fetchAllSchedulesForUsers = async (
  userIds: number[], 
  searchStart: Date, 
  searchEnd: Date
): Promise<Schedule[]> => {

  // 1. 세 종류의 일정을 병렬로(concurrently) 가져옵니다.
  const [
    personalSchedules, 
    groupSchedules, 
    rawLectures
  ] = await Promise.all([
    fetchPersonalSchedules(userIds, searchStart, searchEnd),
    fetchGroupSchedules(userIds, searchStart, searchEnd),
    fetchRawLectures(userIds)
  ]);

  // 2. '수업' 일정을 탐색 범위에 맞게 구체적인 일정으로 확장합니다.
  const expandedLectures = expandLectures(rawLectures, searchStart, searchEnd);

  // 3. 모든 일정 배열을 하나로 합칩니다.
  // (개인, 그룹 일정은 DB에서 이미 camelCase로 가져왔으므로 매핑 불필요)
  const allSchedules = [
    ...personalSchedules,
    ...groupSchedules,
    ...expandedLectures,
  ];

  // 4. (중요) 계산을 위해 모든 일정을 시작 시간 순으로 정렬합니다.
  allSchedules.sort((a, b) => a.startTime.getTime() - b.startTime.getTime());

  return allSchedules;
};

// --- 3. 헬퍼 함수 (File-Private) ---

/**
 * [DB] 유저들의 '개인 일정'을 탐색 범위 기준으로 조회합니다.
 */
const fetchPersonalSchedules = async (
  userIds: number[], 
  searchStart: Date, 
  searchEnd: Date
): Promise<BaseScheduleFromDB[]> => {
  
  const query = `
    SELECT 
      user_id AS "userId", 
      start_time AS "startTime", 
      end_time AS "endTime"
    FROM personal_schedules
    WHERE
      user_id = ANY($1::bigint[]) -- $1: userIds
      AND start_time <= $2        -- $2: searchEnd
      AND end_time >= $3;         -- $3: searchStart
  `;
  
  try {
    // pg는 timestamptz를 Date 객체로 자동 변환합니다.
    const { rows }: { rows: BaseScheduleFromDB[] } = await pool.query(query, [
      userIds, 
      searchEnd, 
      searchStart
    ]);
    return rows; // 별도 매핑 필요 없음
  } catch (error) {
    console.error('Error fetching personal schedules:', error);
    throw new Error('Failed to fetch personal schedules');
  }
};

/**
 * [DB] 유저들의 '그룹 일정'을 탐색 범위 기준으로 조회합니다.
 * (가정) 'group_members' (user_id, group_id) 중간 테이블이 존재
 */
const fetchGroupSchedules = async (
  userIds: number[], 
  searchStart: Date, 
  searchEnd: Date
): Promise<BaseScheduleFromDB[]> => {
  
  const query = `
    SELECT 
      gm.user_id AS "userId", 
      gs.start_time AS "startTime", 
      gs.end_time AS "endTime"
    FROM group_schedules AS gs
    JOIN group_members AS gm ON gs.group_id = gm.group_id
    WHERE 
      gm.user_id = ANY($1::bigint[]) -- $1: userIds
      AND gs.start_time <= $2         -- $2: searchEnd
      AND gs.end_time >= $3;          -- $3: searchStart
  `;

  try {
    const { rows }: { rows: BaseScheduleFromDB[] } = await pool.query(query, [
      userIds, 
      searchEnd, 
      searchStart
    ]);
    return rows; // 별도 매핑 필요 없음
  } catch (error) {
    console.error('Error fetching group schedules:', error);
    throw new Error('Failed to fetch group schedules');
  }
};

/**
 * [DB] 유저들의 '수업 일정 정의'를 모두 조회합니다.
 */
const fetchRawLectures = async (userIds: number[]): Promise<LectureFromDB[]> => {
  
  const query = `
    SELECT 
      id, 
      user_id AS "userId", 
      start_time AS "startTime", 
      end_time AS "endTime",     
      day_of_week AS "dayOfWeek", 
      repeat_start AS "repeatStart", 
      repeat_end AS "repeatEnd"     
    FROM lectures
    WHERE user_id = ANY($1::bigint[]);
  `;

  try {
    // pg는 to_char()로 변환된 값들을 string으로 반환합니다.
    const { rows }: { rows: LectureFromDB[] } = await pool.query(query, [userIds]);
    return rows;
  } catch (error) {
    console.error('Error fetching raw lectures:', error);
    throw new Error('Failed to fetch raw lectures');
  }
};

/**
 * '수업 정의' 배열을 탐색 범위 내의 구체적인 'Schedule' 배열로 확장합니다.
 * (DB 접근 X, 순수 함수)
 */
const expandLectures = (
  lectures: LectureFromDB[], 
  searchStart: Date, 
  searchEnd: Date
): Schedule[] => {
  const expanded: Schedule[] = [];
  const oneDay = 1000 * 60 * 60 * 24; // 하루 (ms)

  for (const lecture of lectures) {
    // 'hh:mi' 형식이므로 :ss 걱정 없이 파싱
    const [startHour, startMin] = lecture.startTime.split(':').map(Number);
    const [endHour, endMin] = lecture.endTime.split(':').map(Number);
    
    // 'yyyy-mm-dd' 형식이므로 new Date()로 안전하게 파싱
    const repeatStart = new Date(lecture.repeatStart);
    const repeatEnd = new Date(lecture.repeatEnd);

    let currentDate = new Date(Math.max(
        searchStart.getTime(), 
        repeatStart.getTime()
    ));
    const finalEndDate = new Date(Math.min(
        searchEnd.getTime(), 
        repeatEnd.getTime()
    ));

    currentDate.setHours(0, 0, 0, 0);
    finalEndDate.setHours(0, 0, 0, 0);

    while (currentDate.getTime() <= finalEndDate.getTime()) {
      
      // *** [중요] 요일 변환 로직 ***
      // DB: 월=0, 화=1, ..., 토=5, 일=6
      // JS (getDay()): 일=0, 월=1, ..., 토=6
      // (DB 요일 + 1) % 7 = JS 요일
      const jsDayOfWeek = (lecture.dayOfWeek + 1) % 7;
      
      if (currentDate.getDay() === jsDayOfWeek) {
        
        // (중요) UTC 기준으로 생성하여 timestamptz 형식과 통일
        const startTime = new Date(Date.UTC(
          currentDate.getUTCFullYear(),
          currentDate.getUTCMonth(),
          currentDate.getUTCDate(),
          startHour,
          startMin
        ));

        const endTime = new Date(Date.UTC(
          currentDate.getUTCFullYear(),
          currentDate.getUTCMonth(),
          currentDate.getUTCDate(),
          endHour,
          endMin
        ));

        expanded.push({
          userId: lecture.userId,
          startTime: startTime,
          endTime: endTime,
        });
      }
      currentDate = new Date(currentDate.getTime() + oneDay);
    }
  }
  return expanded;
};