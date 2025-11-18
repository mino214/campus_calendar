import { Request, Response } from 'express';

import * as appointmentService from "../../service/appointment";

/**
 * [GET] 약속 상세 정보 및 후보 목록 조회
 */
export const getAppointmentDetails = async (req: Request, res: Response) => {
  try {
    // URL 파라미터에서 groupId와 appointmentId 추출 (string -> number 변환)
    const groupId = Number(req.params.groupId);
    const appointmentId = Number(req.params.appointmentId);

    if (isNaN(groupId) || isNaN(appointmentId)) {
      return res.status(400).json({ message: "Invalid ID format" });
    }

    // 서비스 로직 호출
    const result = await appointmentService.fetchAppointmentWithCandidates(groupId, appointmentId);

    if (!result) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    // 성공 응답
    res.status(200).json(result);

  } catch (error) {
    console.error("Error fetching appointment details:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};