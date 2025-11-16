import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../../type/requestTypes';

import *  as appointmentService from '../../service/appointment';

/**
 * 약속 시간 후보 추천 요청을 처리하는 컨트롤러 함수
 */
export const createAppointment = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { groupId } = req.params;
    const { appointment, members, prompt } = req.body;
    
    const userId = req.userId;
    
    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    // 서비스 로직 함수 호출
    const candidates = await appointmentService.createAppointment(
      parseInt(groupId),
      userId,
      appointment,
      members,
      prompt,
    );

    res.status(200).json(candidates);
  } catch (error) {
    console.error('Error in createAppointmentCandidates:', error);
    res.status(500).json({ message: 'Error recommending appointment times' });
  }
};