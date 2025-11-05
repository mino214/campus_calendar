import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../../type/requestTypes';
import * as userService from '../../service/user';

/**
 * 내 친구 삭제 요청을 처리하는 컨트롤러 함수
 */
export const removeUserFriend = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.userId;
    const { friendId } = req.params;

    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    if (!friendId) {
      return res.status(400).json({ message: 'friendId is required' });
    }

    // 서비스 함수를 호출하여 친구를 삭제합니다.
    await userService.removeUserFriend(userId, Number(friendId));

    return res.status(200).json({ message: 'Friend removed successfully' });
    
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
};
