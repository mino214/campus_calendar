import { Request, Response } from 'express';

import * as scheduleService from '../../../service/schedule';

/**
 * GET /groups/:groupId/schedules/:startTime
 * 특정 그룹의 1주일간 스케줄을 조회합니다.
 */
export const getGroupSchedules = async (req: Request, res: Response): Promise<void> => {
  try {
    const groupId = parseInt(req.params.groupId, 10);

    const { startTime } = req.params;

    if (isNaN(groupId)) {
      res.status(400).json({ message: '유효하지 않은 groupId 입니다.' });
      return;
    }

    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    
    if (!dateRegex.test(startTime) || isNaN(new Date(startTime).getTime())) {
      res.status(400).json({ message: '날짜 형식이 잘못되었거나 유효하지 않은 날짜입니다. (YYYY-MM-DD)' });
      return;
    }

    const result = await scheduleService.findGroupSchedulesForWeek(groupId, startTime);

    res.status(200).json(result);

  } catch (error) {
    console.error('Error in getGroupSchedules controller:', error);
    res.status(500).json({ message: '서버 내부 오류가 발생했습니다.' });
  }
};