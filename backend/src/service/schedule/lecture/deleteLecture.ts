import { pool } from "../../../config/db";

/**
 * 특정 수업 일정을 삭제합니다.
 * @param userId 유저 ID (권한 확인용)
 * @param lectureId 삭제할 수업 ID
 * @returns Promise<void>
 */
export const deleteLecture = async (
  userId: number,
  lectureId: number
): Promise<void> => {
  
  const query = `
    DELETE FROM lectures
    WHERE
      id = $1          
      AND user_id = $2 
  `;

  const values = [lectureId, userId];

  try {
    const { rowCount } = await pool.query(query, values);

    // rowCount가 0이라는 것은 
    // 1. lectureId가 존재하지 않거나
    // 2. user_id가 일치하지 않아 (남의 강의)
    // -> 어느 경우든 '찾을 수 없음'으로 처리
    if (rowCount === 0) {
      throw new Error('NOT_FOUND');
    }
    
    // 성공 시 반환값 없음 (void)

  } catch (error: any) {
    // 쿼리 에러나 'NOT_FOUND' 에러를 컨트롤러로 다시 던짐
    console.error('Error deleting lecture:', error);
    if (error.message === 'NOT_FOUND') {
      throw error; // 404 처리를 위해 그대로 던짐
    }
    throw new Error('수업 일정 삭제 중 오류가 발생했습니다.');
  }
};