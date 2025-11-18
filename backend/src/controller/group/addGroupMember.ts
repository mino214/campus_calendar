import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../../type/requestTypes';
import * as groupService from '../../service/group';

/**
 * 그룹 멤버를 추가하는 요청을 처리하는 컨트롤러 함수
 */

/*
export const addGroupMember = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.userId;
    const { groupId } = req.params;
    const { memberId } = req.body;

    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    if (!groupId) {
      return res.status(400).json({ message: 'groupId is required' });
    }

    if (!memberId) {
      return res.status(400).json({ message: 'memberId is required' });
    }

    // 서비스 함수를 호출하여 그룹 멤버를 추가합니다.
    await groupService.addGroupMember(
      Number(groupId),
      Number(memberId)
    );

    return res.status(200).json({ message: 'Group member added successfully' });
  } catch (error) {
    console.error('Error adding group member:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}; */

export const addGroupMembers = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.userId;
    const { groupId } = req.params;
    const { memberIds } = req.body;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (!groupId) {
      return res.status(400).json({ message: "groupId is required" });
    }

    if (!Array.isArray(memberIds) || memberIds.length === 0) {
      return res.status(400).json({
        message: "memberIds must be a non-empty array",
      });
    }

    await groupService.addGroupMembers(Number(groupId), memberIds);

    return res.status(200).json({ message: "Group members added successfully" });
  } catch (error) {
    console.error("Error adding group members:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};