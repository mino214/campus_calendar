import { Request, Response } from "express";

import * as scheduleService from '../../service/schedule';

/**
 * GET /users/:userId/schedules/:startTime
 * 특정 친구의 1주일간 스케줄을 조회합니다.
 */
export const getFriendSchedules = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = parseInt(req.params.userId, 10);

    const { startTime } = req.params;

     // 2. [유효성 검사]
    if (isNaN(userId)) {
      res.status(400).json({ message: '유효하지 않은 userId 입니다.' });
      return;
    }

    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    
    if (!dateRegex.test(startTime) || isNaN(new Date(startTime).getTime())) {
      res.status(400).json({ message: '날짜 형식이 잘못되었거나 유효하지 않은 날짜입니다. (YYYY-MM-DD)' });
      return;
    }

    // 서비스 호출
    const result = await scheduleService.findSchedulesForWeek(userId, startTime);

    // 성공 응답 (개선된 구조의 객체)
    res.status(200).json(result);

  } catch (error) {
    console.error('Error in getFriendSchedules controller:', error);
    res.status(500).json({ message: '서버 내부 오류가 발생했습니다.' });
  }
};