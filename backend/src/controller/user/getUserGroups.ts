import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../../type/requestTypes';
import * as userService from '../../service/user';

/**
 * 내가 속한 그룹 목록 조회 요청을 처리하는 컨트롤러 함수
 */
export const getUserGroups = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    // 서비스 함수를 호출하여 그룹 목록을 가져옵니다.
    const userGroups = await userService.getUserGroups(userId);

    return res.status(200).json(userGroups);
    
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
};