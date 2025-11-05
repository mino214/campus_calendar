import { pool } from "../../../config/db";

/**
 * 특정 유저의 모든 수업 일정 반복 날짜를 일괄 수정합니다.
 * @param userId 유저 ID
 * @param repeatStartDate 'YYYY-MM-DD'
 * @param repeatEndDate 'YYYY-MM-DD'
 * @returns 수정된 행(row)의 개수
 */
export const updateAllLecturesRepeatDate = async (
  userId: number,
  repeatStartDate: string,
  repeatEndDate: string
): Promise<number | any> => {
  
  const query = `
    UPDATE lectures
    SET
      repeat_start = $1,
      repeat_end = $2
    WHERE
      user_id = $3; 
  `;

  const values = [repeatStartDate, repeatEndDate, userId];

  try {
    // rowCount: 이 쿼리로 인해 변경된 행의 수
    const { rowCount } = await pool.query(query, values);

    // 만약 유저의 수업이 0개라서 0이 반환되어도 에러는 아님
    // (0개의 행이 업데이트된 것이므로)
    return rowCount; 

  } catch (error: any) {
    console.error('Error updating all lecture repeat dates:', error);
    throw new Error('수업 반복 날짜 일괄 수정 중 오류가 발생했습니다.');
  }
};