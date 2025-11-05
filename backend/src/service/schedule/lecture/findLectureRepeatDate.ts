import { pool } from "../../../config/db";

/**
 * GET /users/me/lectures/repeatDate 응답 형식
 */
interface LectureRepeatDateResponse {
  repeatStartDate: string; // 'YYYY-MM-DD'
  repeatEndDate: string;   // 'YYYY-MM-DD'
}

/**
 * 유저의 (첫 번째) 수업 일정에서 반복 날짜를 조회합니다.
 * @param userId 유저 ID
 * @returns { repeatStartDate, repeatEndDate }
 */
export const findLectureRepeatDate = async (
  userId: number
): Promise<LectureRepeatDateResponse> => {
  
  const query = `
    SELECT
      TO_CHAR(repeat_start, 'YYYY-MM-DD') AS "repeatStartDate",
      TO_CHAR(repeat_end, 'YYYY-MM-DD') AS "repeatEndDate"
    FROM
      lectures
    WHERE
      user_id = $1
    LIMIT 1;
  `;

  try {
    const { rows, rowCount } = await pool.query<LectureRepeatDateResponse>(query, [userId]);

    // 해당 유저의 수업이 0개인 경우
    if (rowCount === 0) {
      throw new Error('NOT_FOUND');
    }

    // 조회된 날짜 반환
    return rows[0];

  } catch (error: any) {
    console.error('Error fetching lecture repeat date:', error);
    if (error.message === 'NOT_FOUND') {
      throw error; // 404 처리를 위해 컨트롤러로 던짐
    }
    throw new Error('수업 반복 날짜 조회 중 오류가 발생했습니다.');
  }
};