import { pool } from '../../config/db';

/**
 * @description (가정) req.body DTO 타입
 */
interface UpdateUserDto {
  nickname: string;
  email: string;
  profileImage: string | null; // 프로필 이미지는 null일 수도 있습니다.
}

/**
 * @description ID로 사용자 정보 수정 (항상 UPDATE 실행)
 * @param userId 수정할 사용자의 ID
 * @param dto nickname, email, profileImage 포함
 */
export const updateUser = async (userId: number, dto: UpdateUserDto): Promise<void> => {
  const { nickname, email, profileImage } = dto;

  // 1. SQL 쿼리문: DB 컬럼명이 snake_case (profile_image)라고 가정
  const query = `
    UPDATE users
    SET nickname = $1, email = $2, profile_image = $3
    WHERE id = $4
  `;
  const values = [nickname, email, profileImage, userId];

  try {
    // 2. 쿼리 실행
    const result = await pool.query(query, values);

    // 3. (중요) 업데이트된 행이 0개라면, 해당 유저가 없다는 뜻.
    if (result.rowCount === 0) {
      throw new Error('User not found'); // 컨트롤러에서 404로 처리
    }

  } catch (error: any) {
    // 'User not found' 에러를 다시 던지거나
    if (error.message === 'User not found') {
      throw error;
    }
    // 그 외 DB 에러 처리
    console.error('Error updating user:', error);
    throw new Error('Failed to update user in database.');
  }
};