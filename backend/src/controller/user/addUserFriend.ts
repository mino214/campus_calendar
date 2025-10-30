import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../../type/requestTypes';
import * as userService from '../../service/user';

/**
 * 내 친구 추가 요청을 처리하는 컨트롤러 함수
 */
export const addUserFriend = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.userId;
    const { friendId } = req.body;

    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    if (!friendId) {
      return res.status(400).json({ message: 'friendId is required' });
    }

    // 서비스 함수를 호출하여 친구를 추가합니다.
    await userService.addUserFriend(userId, friendId);

    return res.status(201).json({ message: 'Friend added successfully' });
    
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
};