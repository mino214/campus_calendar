import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../../type/requestTypes';
import * as groupService from '../../service/group';

/**
 * 그룹 게시판에 댓글을 추가하는 요청을 처리하는 컨트롤러 함수
 */
export const addGroupComment = async (req: AuthenticatedRequest, res: Response) => {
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
      return res.status(400).json({ message: 'Comment content is required' });
    }

    // 서비스 함수를 호출하여 그룹 게시판에 댓글을 추가합니다.
    const newComment = await groupService.addGroupComment(
      Number(groupId),
      Number(userId),
      content
    );

    return res.status(201).json(newComment);
    
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
};