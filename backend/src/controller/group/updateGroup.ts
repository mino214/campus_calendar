import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../../type/requestTypes';
import * as groupService from '../../service/group';

/**
 * 그룹 수정 요청을 처리하는 컨트롤러 함수
 */

export const updateGroup = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.userId;
    const { group_id } = req.params;
    const { name, description, profile_image } = req.body;

    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    if (!group_id) {
      return res.status(400).json({ message: 'group_id is required' });
    }

    // 서비스 함수를 호출하여 그룹을 수정합니다.
    const updatedGroup = await groupService.updateGroup(
      Number(group_id),
      {
        name,
        description,
        profile_image
      }
    );

    return res.status(200).json(updatedGroup);
  } catch (error) {
    console.error('Error updating group:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};