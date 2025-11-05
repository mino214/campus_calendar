import { pool } from "../../../config/db";

/**
 * API 응답 형식을 정의하는 인터페이스
 * GET /users/me/lectures
 */
interface LectureResponse {
  id: number;
  title: string;
  memo: string | null;
  startTime: string; // 'HH:MI' 형식
  endTime: string;   // 'HH:MI' 형식
  dayOfWeek: number;
}

/**
 * 특정 유저 ID로 모든 수업 일정을 조회합니다.
 * @param userId 유저 ID
 * @returns LectureResponse 배열
 */
export const findLectures = async (userId: number): Promise<LectureResponse[]> => {
  
  const query = `
    SELECT
      id,
      title,
      memo,
      TO_CHAR(start_time, 'HH24:MI') AS "startTime",
      TO_CHAR(end_time, 'HH24:MI') AS "endTime",
      day_of_week AS "dayOfWeek"
    FROM
      lectures
    WHERE
      user_id = $1
    ORDER BY
      "dayOfWeek" ASC, "startTime" ASC;
  `;

  try {
    const { rows } = await pool.query<LectureResponse>(query, [userId]);
    return rows;
  } catch (error) {
    console.error('Error fetching lectures by user ID:', error);
    throw new Error('데이터베이스에서 수업 목록을 조회하는 중 오류가 발생했습니다.');
  }
};