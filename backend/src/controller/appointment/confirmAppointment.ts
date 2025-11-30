import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../../type/requestTypes';

import *  as appointmentService from '../../service/appointment';

/**
 * [POST] 약속 확정 (그룹 일정 추가)
 */

/*
export const confirmAppointment = async (req: AuthenticatedRequest, res: Response) => {
  try {
    // 1. URL 파라미터 및 토큰 정보 추출
    const groupId = Number(req.params.groupId);
    const appointmentId = Number(req.params.appointmentId);
    const userId = req.userId; // validateToken에서 넣어준 유저 ID

    // 2. Body 데이터 추출 (사용자가 선택한 시간대 후보 ID)
    const { candidateId } = req.body;

    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    // 유효성 검사
    if (isNaN(groupId) || isNaN(appointmentId) || !candidateId) {
      return res.status(400).json({ message: "Invalid request data. 'candidateId' is required." });
    }

    // 3. 서비스 로직 호출
    const result = await appointmentService.confirmAppointment(groupId, appointmentId, userId, candidateId);

    // 4. 결과 처리
    if (!result.success) {
      if (result.error === 'NOT_FOUND') {
        return res.status(404).json({ message: "Appointment or Candidate not found." });
      }
      if (result.error === 'FORBIDDEN') {
        return res.status(403).json({ message: "Only the creator can confirm this appointment." });
      }
      return res.status(500).json({ message: "Failed to confirm appointment." });
    }

    res.status(200).json({
      message: "Appointment confirmed and added to group schedule.",
      scheduleId: result.scheduleId
    });

  } catch (error) {
    console.error("Error confirming appointment:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}; */

export const confirmAppointment = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const groupId = Number(req.params.groupId);
    const appointmentId = Number(req.params.appointmentId);
    const userId = req.userId!;
    const { candidateId } = req.body;

    const result = await appointmentService.confirmAppointment(
      groupId,
      appointmentId,
      userId,
      candidateId
    );

    return res.status(200).json({
      success: true,
      message: "Appointment confirmed and added to group schedule.",
      scheduleId: result.scheduleId
    });

  } catch (e: any) {
    console.error("Error confirming appointment:", e);

    if (e.message === "FORBIDDEN") {
      return res.status(403).json({ success: false, message: "Only the creator can confirm this appointment." });
    }

    if (e.message === "NOT_FOUND") {
      return res.status(404).json({ success: false, message: "Appointment or candidate not found." });
    }

    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};