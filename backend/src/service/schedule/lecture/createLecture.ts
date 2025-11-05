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
 * 새 수업 일정을 생성합니다 (트랜잭션 사용)
 * @param userId 유저 ID
 * @param lectureData 생성할 수업 데이터
 * @returns 생성된 수업 정보 (API 응답 형식)
 */
export const createLecture = async (
  userId: number,
  lectureData: LectureCreateDTO
): Promise<LectureCreateResponse> => {
  
  // 1. DB Pool에서 클라이언트(연결) 가져오기
  const client = await pool.connect();

  try {
    // 2. 트랜잭션 시작
    await client.query('BEGIN');

    // 3. (SELECT) 해당 유저의 기존 수업에서 'repeat' 날짜 조회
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
      // 4-A. [기존 유저] -> 기존 날짜 사용
      // DB의 DATE 타입을 'YYYY-MM-DD' 문자열로 변환 (이미 문자열일 수 있지만 보장)
      repeatStart = new Date(repeatResult.rows[0].repeat_start).toISOString().split('T')[0];
      repeatEnd = new Date(repeatResult.rows[0].repeat_end).toISOString().split('T')[0];

    } else {
      // 4-B. [신규 유저] -> 현재 날짜 기준으로 학기 계산
      // (이 로직은 PostgreSQL이 아닌 Node.js 서버 시간 기준)
      const today = new Date();
      const currentYear = today.getFullYear();
      const currentMonth = today.getMonth() + 1; // (JS의 월은 0-11)

      if (currentMonth >= 1 && currentMonth <= 6) {
        // 1학기 (1월~6월)
        repeatStart = `${currentYear}-03-01`;
        repeatEnd = `${currentYear}-06-30`; 
      } else {
        // 2학기 (7월~12월)
        repeatStart = `${currentYear}-09-01`;
        repeatEnd = `${currentYear}-12-31`;
      }
    }

    // 5. (INSERT) 새 수업 데이터 삽입
    const { title, memo, startTime, endTime, dayOfWeek } = lectureData;
    
    const insertQuery = `
      INSERT INTO lectures (
        user_id, title, memo, 
        start_time, end_time, day_of_week, 
        repeat_start, repeat_end
      ) 
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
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
      userId, title, memo,
      startTime, endTime, dayOfWeek,
      repeatStart, repeatEnd
    ];

    const insertResult = await client.query<LectureCreateResponse>(insertQuery, values);

    // 6. 트랜잭션 커밋 (모든 작업 확정)
    await client.query('COMMIT');

    // 7. 삽입된 결과 반환
    return insertResult.rows[0];

  } catch (error) {
    // 8. 에러 발생 시 트랜잭션 롤백 (모든 작업 취소)
    await client.query('ROLLBACK');
    console.error('Error creating lecture:', error);
    throw new Error('수업 일정 생성 중 오류가 발생했습니다.');

  } finally {
    // 9. 사용한 DB 클라이언트(연결) 반납
    client.release();
  }
};