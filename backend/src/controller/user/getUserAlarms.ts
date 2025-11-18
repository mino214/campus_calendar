import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../../type/requestTypes';
import * as userService from '../../service/user';

/**
 * 내가 속한 전체 그룹의 알람 목록을 조회하는 컨트롤러 함수
 */

export const getUserAlarms = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    // 서비스 함수를 호출하여 사용자의 알람 목록을 가져옵니다.
    const alarmsList = await userService.getUserAlarms(userId);

    return res.status(200).json(alarmsList);
    
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
};