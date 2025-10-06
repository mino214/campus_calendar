import { Request, Response } from 'express'; // AuthenticatedRequest 대신 기본 Request 사용

import * as scheduleService from '../../../service/schedule';

/**
 * POST /groups/:groupId/schedules
 * 새로운 그룹 스케줄을 생성하고 멤버를 초대합니다.
 */
export const createGroupSchedule = async (req: Request, res: Response): Promise<void> => {
  try {
    // URL과 Body에서 데이터 추출 (creatorId 관련 로직 없음)
    const groupId = parseInt(req.params.groupId, 10);
    const { schedule, members } = req.body;

    // 유효성 검사
    if (isNaN(groupId)) {
      res.status(400).json({ message: '유효하지 않은 groupId 입니다.' });
      return; 
    }

    if (!schedule || !schedule.title || !schedule.startTime || !schedule.endTime) {
      res.status(400).json({ message: 'schedule 객체와 하위 속성(title, startTime, endTime)은 필수입니다.' });
      return;
    }
    
    // 서비스 호출
    const newSchedule = await scheduleService.createGroupScheduleWithParticipants(groupId, schedule, members);

    if (!newSchedule) {
      res.status(404).json({ message: '스케줄을 생성할 권한이 없습니다.' });
      return;
    }

    // 201 Created 응답
    res.status(201).json(newSchedule);

  } catch (error) {
    console.error('Error in postGroupSchedule controller:', error);
    res.status(500).json({ message: '서버 내부 오류가 발생했습니다.' });
  }
};