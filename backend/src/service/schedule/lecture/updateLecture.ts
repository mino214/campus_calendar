import { pool } from "../../../config/db";

/**
 * Service에서 사용할 Update Request Body 타입
 */
interface LectureUpdateDTO {
  title: string;
  memo: string | null;
  startTime: string; // 'HH:MI'
  endTime: string;   // 'HH:MI'
  dayOfWeek: number;
}

/**
 * PUT 응답으로 반환할 타입
 */
interface LectureUpdateResponse {
    id: number;
    title: string;
    memo: string | null;
    startTime: string; // 'HH:MI'
    endTime: string;   // 'HH:MI'
    dayOfWeek: number;
}

/**
 * 특정 수업 일정을 수정합니다.
 * @param userId 유저 ID (권한 확인용)
 * @param lectureId 수정할 수업 ID
 * @param lectureData 수정할 수업 데이터
 * @returns 수정된 수업 정보
 */
export const updateLecture = async (
  userId: number,
  lectureId: number,
  lectureData: LectureUpdateDTO
): Promise<LectureUpdateResponse> => {
  
  const { title, memo, startTime, endTime, dayOfWeek } = lectureData;

  const query = `
    UPDATE lectures
    SET
      title = $1,
      memo = $2,
      start_time = $3,
      end_time = $4,
      day_of_week = $5
    WHERE
      id = $6       
      AND user_id = $7
    RETURNING 
      id,
      title,
      memo,
      TO_CHAR(start_time, 'HH24:MI') AS "startTime",
      TO_CHAR(end_time, 'HH24:MI') AS "endTime",
      day_of_week AS "dayOfWeek";
  `;

  const values = [
    title, memo, startTime, endTime, dayOfWeek, 
    lectureId, userId
  ];

  try {
    const { rows, rowCount } = await pool.query<LectureUpdateResponse>(query, values);

    // rowCount가 0이라는 것은 
    // 1. lectureId가 존재하지 않거나
    // 2. user_id가 일치하지 않아 (남의 강의)
    // -> 어느 경우든 '찾을 수 없음'으로 처리
    if (rowCount === 0) {
      throw new Error('NOT_FOUND');
    }

    // 수정된 데이터 반환
    return rows[0];

  } catch (error: any) {
    // 쿼리 에러나 'NOT_FOUND' 에러를 컨트롤러로 다시 던짐
    console.error('Error updating lecture:', error);
    if (error.message === 'NOT_FOUND') {
      throw error; // 404 처리를 위해 그대로 던짐
    }
    throw new Error('수업 일정 수정 중 오류가 발생했습니다.');
  }
};