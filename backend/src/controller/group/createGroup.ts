// controller/group.ts
import { Response } from 'express';
import { AuthenticatedRequest } from '../../type/requestTypes';
import * as groupService from '../../service/group';

/**
 * 그룹 생성 요청을 처리하는 컨트롤러
 */
export const createGroup = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.userId;
    const { name, description, profileImage } = req.body;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (!name) {
      return res.status(400).json({ message: "Group name is required" });
    }

    // 서비스 호출 (userId 추가됨)
    const newGroup = await groupService.createGroup(userId, {
      name,
      description,
      profileImage,
    });

    return res.status(201).json(newGroup);
  } catch (error) {
    console.error("Error creating group:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};