import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../../type/requestTypes';
import * as userService from '../../service/user';

/**
 * 친구 추가 화면에서 유저 검색 요청을 처리하는 컨트롤러 함수
 */
export const searchUsersByName = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.userId;
    const { userName } = req.query;

    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    if (!userName || typeof userName !== 'string') {
      return res.status(400).json({ message: 'userName query parameter is required' });
    }

    // 서비스 함수를 호출하여 이름으로 유저를 검색합니다.
    const users = await userService.searchUsersByName(userId, userName);

    return res.status(200).json(users);
    
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
};