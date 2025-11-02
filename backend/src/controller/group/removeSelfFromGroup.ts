import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../../type/requestTypes';
import * as groupService from '../../service/group';

/**
 * 그룹에서 본인을 제거하는 요청을 처리하는 컨트롤러 함수
 */
export const removeSelfFromGroup = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.userId;
    const { groupId } = req.params;

    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    if (!groupId) {
      return res.status(400).json({ message: 'groupId is required' });
    }

    // 서비스 함수를 호출하여 본인을 그룹에서 제거합니다.
    await groupService.removeSelfFromGroup(
      Number(groupId),
      Number(userId)
    );

    return res.status(200).json({ message: 'Successfully removed from group' });
  } catch (error) {
    console.error('Error removing self from group:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};