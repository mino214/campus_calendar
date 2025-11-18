import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../../type/requestTypes';
import * as groupService from '../../service/group';

/**
 * 특정 그룹의 공지사항을 추가 또는 수정하는 요청을 처리하는 컨트롤러 함수
 */
export const updateGroupNotice = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.userId;
    const { groupId } = req.params;
    const { content } = req.body;

    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    if (!groupId) {
      return res.status(400).json({ message: 'groupId is required' });
    }

    if (!content) {
      return res.status(400).json({ message: 'Notice content is required' });
    }

    // 서비스 함수를 호출하여 그룹 공지사항을 추가 또는 수정합니다.
    await groupService.updateGroupNotice(Number(groupId), content);

    return res.status(200).json({ message: 'Group notice updated successfully' });
    
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
};