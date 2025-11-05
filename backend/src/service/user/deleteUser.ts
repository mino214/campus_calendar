import { pool } from '../../config/db';

/**
 * @description ID로 사용자 삭제 
 * @param userId 삭제할 사용자의 ID
 */
export const deleteUser = async (userId: number): Promise<void> => {
  const query = 'DELETE FROM users WHERE id = $1';
  const values = [userId];

  try {
    const result = await pool.query(query, values);

    // 실제로 행이 삭제되었는지 확인
    // result.rowCount는 영향을 받은 행의 수를 반환합니다.
    if (result.rowCount === 0) {
      // 삭제할 유저가 없는 경우 (이미 삭제되었거나 ID가 잘못됨)
      console.warn(`User (ID: ${userId}) not found for deletion. Already deleted?`);
      return;
    }

    // console.log(`User (ID: ${userId}) deleted successfully.`);

  } catch (error: any) {
    // 데이터베이스 쿼리 실행 중 발생한 에러 처리
    console.error('Error executing delete query:', error);
    throw new Error('Failed to delete user from database.');
  }
};