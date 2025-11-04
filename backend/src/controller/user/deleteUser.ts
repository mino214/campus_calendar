import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../type/requestTypes';
import * as userService from '../../service/user';

/**
 * @description DELETE /users/me
 * 사용자 본인 계정 탈퇴
 */
export const deleteUser = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId;

    if (!userId) {
      res.status(401).json({ message: 'Authentication failed: User ID not found.' });
      return;
    }

    // 서비스 로직 호출
    await userService.deleteUser(userId);

    // 성공 응답 (200 OK 또는 204 No Content)
    res.status(200).json({ message: 'User deleted successfully.' });

  } catch (error) {
    console.error(error);
  }
};