import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../type/requestTypes';
import * as userService from '../../service/user';

/**
 * @description PUT /users/me
 * 사용자 본인 정보 수정
 */
export const updateUser = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    const { nickname, email, profileImage } = req.body;

    if (!userId) {
      res.status(401).json({ message: 'Authentication failed: User ID not found.' });
      return;
    }

    // req.body 필수 값 유효성 검사
    // profileImage는 null일 수 있음
    if (nickname === undefined || email === undefined) {
      res.status(400).json({
        message: 'Missing required fields: nickname, email, profileImage'
      });
      return;
    }

    // 2. 서비스 로직 호출 (DTP 객체 전달)
    await userService.updateUser(userId, { nickname, email, profileImage });

    // 3. 성공 응답
    res.status(200).json({ message: 'User updated successfully.' });

  } catch (error: any) {
    // 4. 서비스에서 'User not found' 에러를 던진 경우
    if (error.message === 'User not found') {
      res.status(404).json({ message: 'User not found.' });
      return;
    }
  }
};