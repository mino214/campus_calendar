import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../../type/requestTypes';
import * as groupService from '../../service/group';

/**
 * 특정 그룹의 알람 목록 조회 요청을 처리하는 컨트롤러 함수
 */
export const getGroupAlarms = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.userId;
    const { groupId } = req.params;

    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    if (!groupId) {
      return res.status(400).json({ message: 'groupId is required' });
    }

    // 서비스 함수를 호출하여 그룹 알람 목록을 가져옵니다.
    const groupAlarms = await groupService.getGroupAlarms(Number(groupId));

    return res.status(200).json(groupAlarms);
    
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
};