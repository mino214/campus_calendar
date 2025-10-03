import { Request, Response } from 'express';

import * as scheduleService from '../../../service/schedule';

/**
 * PUT /groups/:groupId/schedules/:scheduleId
 * 그룹 스케줄 및 참여 멤버를 수정합니다.
 */
export const updateGroupSchedule = async (req: Request, res: Response): Promise<void> => {
  try {
  
    const groupId = parseInt(req.params.groupId, 10);
    const scheduleId = parseInt(req.params.scheduleId, 10);

    const { schedule, members } = req.body;

    // 유효성 검사
    if (isNaN(groupId) || isNaN(scheduleId)) {
      res.status(400).json({ message: '유효하지 않은 groupId 또는 scheduleId 입니다.' });
      return; 
    }

    if (!schedule && !members) {
      res.status(400).json({ message: '수정할 내용(schedule 또는 members)이 없습니다.' });
      return;
    }
    
    // 서비스 호출
    const result = await scheduleService.updateGroupScheduleWithParticipants(groupId, scheduleId, schedule, members);

    res.status(200).json(result);

  } catch (error) {
    // 서비스에서 던진 에러를 여기서 처리
    console.error('Error in putGroupSchedule controller:', error);
    res.status(500).json({ message: '서버 내부 오류가 발생했습니다.' });
  }
};