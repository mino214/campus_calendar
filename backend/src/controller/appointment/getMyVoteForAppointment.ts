import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../../type/requestTypes';
import * as appointmentService from "../../service/appointment";

/**
 * 사용자가 특정 그룹의 특정 약속에 대해 투표한 내용을 조회하는 컨트롤러 함수
 */
export const getMyVoteForAppointment = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.userId;
    const { groupId, appointmentId } = req.params;

    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    if (!groupId || !appointmentId) {
      return res.status(400).json({ message: 'groupId and appointmentId are required' });
    }

    // 서비스 함수를 호출하여 사용자의 투표 내용을 가져옵니다.
    const candidateId = await appointmentService.getMyVoteForAppointment(
      userId,
      Number(groupId),
      Number(appointmentId)
    );

    return res.status(200).json({ candidateId });
    
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
};