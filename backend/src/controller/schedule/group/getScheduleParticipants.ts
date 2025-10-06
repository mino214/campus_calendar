import { Request, Response } from 'express';
import * as scheduleService from '../../../service/schedule';

// ... 기존의 getGroupSchedules 함수 ...

/**
 * GET /groups/:groupId/schedules/:scheduleId/members
 * 특정 그룹 일정의 참여자 목록을 조회합니다.
 */
export const getScheduleParticipants = async (req: Request, res: Response): Promise<void> => {
  try {
    // 1. URL 파라미터에서 groupId와 scheduleId를 추출
    const groupId = parseInt(req.params.groupId, 10);
    const scheduleId = parseInt(req.params.scheduleId, 10);

    // 2. [유효성 검사]
    if (isNaN(groupId) || isNaN(scheduleId)) {
      res.status(400).json({ message: '유효하지 않은 groupId 또는 scheduleId 입니다.' });
      return;
    }

    // 3. 서비스 호출하여 참여자 목록 조회
    const participants = await scheduleService.findScheduleParticipants(scheduleId, groupId);

    if (!participants) {
      res.status(404).json({ message: '참여자 목록 조회 실패' });
      return;
    }

    // 4. 조회 결과 응답 (참여자가 없으면 빈 배열 [] 이 반환됨)
    res.status(200).json(participants);

  } catch (error) {
    console.error('Error in getScheduleParticipants controller:', error);
    res.status(500).json({ message: '서버 내부 오류가 발생했습니다.' });
  }
};