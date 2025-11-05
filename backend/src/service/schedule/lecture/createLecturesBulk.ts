import { pool } from "../../../config/db";

/**
 * Service에서 사용할 Request Body 타입
 */
interface LectureCreateDTO {
  title: string;
  memo: string | null;
  startTime: string; // 'HH:MI'
  endTime: string;   // 'HH:MI'
  dayOfWeek: number;
}

/**
 * POST 응답으로 반환할 타입
 */
interface LectureCreateResponse extends LectureCreateDTO {
  id: number;
  repeatStart: string; // 'YYYY-MM-DD'
  repeatEnd: string;   // 'YYYY-MM-DD'
}

/**
 * 여러 개의 수업 일정을 일괄 생성합니다 (Bulk Insert)
 * @param userId 유저 ID
 * @param lectures 생성할 수업 데이터 배열
 * @returns 생성된 수업 정보 배열
 */
export const createLecturesBulk = async (
  userId: number,
  lectures: LectureCreateDTO[]
): Promise<LectureCreateResponse[]> => {
  
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // 1. (SELECT) 해당 유저의 기존 'repeat' 날짜 조회 (단일 생성 로직과 동일)
    const findRepeatQuery = `
      SELECT repeat_start, repeat_end 
      FROM lectures 
      WHERE user_id = $1 
      LIMIT 1;
    `;
    const repeatResult = await client.query(findRepeatQuery, [userId]);

    let repeatStart: string;
    let repeatEnd: string;

    if (repeatResult.rows.length > 0) {
      // 2-A. [기존 유저] -> 기존 날짜 사용
      repeatStart = new Date(repeatResult.rows[0].repeat_start).toISOString().split('T')[0];
      repeatEnd = new Date(repeatResult.rows[0].repeat_end).toISOString().split('T')[0];
    } else {
      // 2-B. [신규 유저] -> 현재 날짜 기준으로 학기 계산
      const today = new Date();
      const currentYear = today.getFullYear();
      const currentMonth = today.getMonth() + 1;

      if (currentMonth >= 1 && currentMonth <= 6) { // 1학기
        repeatStart = `${currentYear}-03-01`;
        repeatEnd = `${currentYear}-06-30`; // (6월 30일)
      } else { // 2학기
        repeatStart = `${currentYear}-09-01`;
        repeatEnd = `${currentYear}-12-31`;
      }
    }

    // 3. (Prepare Data) Bulk Insert를 위해 데이터를 배열로 분리
    // [{title: 'a'}, {title: 'b'}] -> ['a', 'b']
    const titles: string[] = [];
    const memos: (string | null)[] = [];
    const startTimes: string[] = [];
    const endTimes: string[] = [];
    const dayOfWeeks: number[] = [];

    for (const lecture of lectures) {
      titles.push(lecture.title);
      memos.push(lecture.memo || null);
      startTimes.push(lecture.startTime);
      endTimes.push(lecture.endTime);
      dayOfWeeks.push(lecture.dayOfWeek);
    }

    // 4. (INSERT) UNNEST를 사용하여 Bulk Insert 실행
    // ($1, $2, $3)는 모든 행에 공통으로 적용
    // UNNEST(...)는 배열을 풀어서 여러 행으로 만듦
    const insertQuery = `
      INSERT INTO lectures (
        user_id, repeat_start, repeat_end,
        title, memo, start_time, end_time, day_of_week
      )
      SELECT
        $1, $2, $3,
        u_title, u_memo, u_start_time, u_end_time, u_day_of_week
      FROM
        UNNEST(
          $4::varchar[],   -- titles
          $5::text[],      -- memos
          $6::time[],      -- startTimes
          $7::time[],      -- endTimes
          $8::smallint[]   -- dayOfWeeks
        ) AS t(u_title, u_memo, u_start_time, u_end_time, u_day_of_week)
      RETURNING
        id, 
        title, 
        memo,
        TO_CHAR(start_time, 'HH24:MI') AS "startTime",
        TO_CHAR(end_time, 'HH24:MI') AS "endTime",
        day_of_week AS "dayOfWeek",
        TO_CHAR(repeat_start, 'YYYY-MM-DD') AS "repeatStart",
        TO_CHAR(repeat_end, 'YYYY-MM-DD') AS "repeatEnd";
    `;

    const values = [
      userId, repeatStart, repeatEnd,
      titles, memos, startTimes, endTimes, dayOfWeeks
    ];

    const insertResult = await client.query<LectureCreateResponse>(insertQuery, values);

    // 5. 트랜잭션 커밋
    await client.query('COMMIT');

    // 6. 삽입된 결과(배열) 반환
    return insertResult.rows;

  } catch (error) {
    // 7. 에러 발생 시 롤백
    await client.query('ROLLBACK');
    console.error('Error creating lectures bulk:', error);
    throw new Error('수업 일정 일괄 생성 중 오류가 발생했습니다.');

  } finally {
    // 8. DB 연결 반납
    client.release();
  }
};