import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../../type/requestTypes';
import * as groupService from '../../service/group';

/**
 * 그룹 게시판에 댓글을 삭제하는 요청을 처리하는 컨트롤러 함수
 */
export const deleteGroupComment = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.userId;
    const { groupId, commentId } = req.params;

    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    if (!groupId) {
      return res.status(400).json({ message: 'groupId is required' });
    }

    if (!commentId) {
      return res.status(400).json({ message: 'commentId is required' });
    }

    // 서비스 함수를 호출하여 그룹 게시판 댓글을 삭제합니다.
    await groupService.deleteGroupComment(
      Number(groupId),
      Number(commentId),
      Number(userId)
    );

    return res.status(204).send();
    
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
};