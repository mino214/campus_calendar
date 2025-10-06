import { Request, Response } from 'express'; // 기본 Request 타입 사용

import * as scheduleService from '../../../service/schedule';

/**
 * DELETE /groups/:groupId/schedules/:scheduleId
 * 특정 그룹 스케줄을 삭제합니다. (인증 없이)
 */
export const deleteGroupSchedule = async (req: Request, res: Response): Promise<void> => {
  try {
    // deleterId(userId) 관련 로직 모두 제거
    const groupId = parseInt(req.params.groupId, 10);
    const scheduleId = parseInt(req.params.scheduleId, 10);

    if (isNaN(groupId) || isNaN(scheduleId)) {
      res.status(400).json({ message: '유효하지 않은 groupId 또는 scheduleId 입니다.' });
      return; 
    }

    // 서비스 호출 시 deleterId 제거
    const deletedCount = await scheduleService.deleteGroupSchedule(scheduleId, groupId);

    if (deletedCount === 0) {
      // 스케줄이 없거나, 그룹이 다른 경우
      res.status(404).json({ message: '스케줄을 찾을 수 없습니다.' });
      return; 
    }

    res.status(204).send();

  } catch (error) {
    console.error('Error in removeGroupSchedule controller:', error);
    res.status(500).json({ message: '서버 내부 오류가 발생했습니다.' });
  }
};