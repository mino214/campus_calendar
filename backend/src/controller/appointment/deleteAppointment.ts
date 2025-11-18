import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../../type/requestTypes';

import * as appointmentService from "../../service/appointment";

// ... (기존 컨트롤러들)

/**
 * [DELETE] 약속 삭제
 */
export const deleteAppointment = async (req: AuthenticatedRequest, res: Response) => {
  try {
    // 1. 파라미터 및 유저 ID 추출
    const groupId = Number(req.params.groupId);
    const appointmentId = Number(req.params.appointmentId);
    
    // validateToken 미들웨어가 넣어준 userId (number라고 가정)
    const userId = req.userId; 

    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    if (isNaN(groupId) || isNaN(appointmentId)) {
      return res.status(400).json({ message: "Invalid ID format" });
    }

    // 2. 서비스 로직 호출
    const result = await appointmentService.removeAppointment(groupId, appointmentId, userId);

    // 3. 결과 처리
    if (!result.success) {
      // 권한 없음(403) 또는 찾을 수 없음(404) 처리
      if (result.error === 'NOT_FOUND') {
        return res.status(404).json({ message: "Appointment not found" });
      }
      if (result.error === 'FORBIDDEN') {
        return res.status(403).json({ message: "You are not the creator of this appointment" });
      }
      return res.status(500).json({ message: "Failed to delete appointment" });
    }

    // 성공 시 200 OK 또는 204 No Content
    res.status(200).json({ message: "Appointment deleted successfully" });

  } catch (error) {
    console.error("Error deleting appointment:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};