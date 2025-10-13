import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../../type/requestTypes';
import * as userService from '../../service/user';

/**
 * 내 프로필 정보 조회 요청을 처리하는 컨트롤러 함수
 */
export const getUserProfile = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    // 서비스 함수를 호출하여 프로필 정보를 가져옵니다.
    const userProfile = await userService.getUserProfile(userId);

    if (!userProfile) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.status(200).json(userProfile);
    
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
};