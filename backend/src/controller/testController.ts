import { Request, Response } from "express";
import { getAllSchedules } from "../services/testService";

// /test에 대한 get요청 처리  (api응답과 비즈니스 메소드 호출만하고 실제 데이터처리는 service에서함)
export const testController = async (req: Request, res: Response) => {
  try {
    const schedules = await getAllSchedules();
    res.json(schedules);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "스케줄 조회 실패" });
  }
};
