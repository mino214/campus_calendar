import { Request , Response } from 'express';
import { AuthenticatedRequest } from '../../type/requestTypes';
import * as appointmentService from "../../service/appointment";

/**
 * 사용자가 특정 그룹의 특정 약속 후보에 투표하는 컨트롤러 함수
 */
export const voteForAppointmentCandidate = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.userId;
    const { groupId, appointmentId } = req.params;
    const { candidateId } = req.body;

    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    if (!groupId || !appointmentId) {
      return res.status(400).json({ message: 'groupId and appointmentId are required' });
    }

    if (!candidateId) {
      return res.status(400).json({ message: 'candidateId is required' });
    }

    // 서비스 함수를 호출하여 사용자의 투표를 기록합니다.
    await appointmentService.voteForAppointmentCandidate(
      userId,
      Number(groupId),
      Number(appointmentId),
      Number(candidateId)
    );

    return res.status(200).json({ message: 'Vote recorded successfully' });
    
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
};