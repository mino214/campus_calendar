import { Response } from 'express';

import { AuthenticatedRequest } from '../../type/requestTypes';

import * as scheduleService from '../../service/schedule';

// ... 기존 함수들 ...

/**
 * DELETE /users/me/schedules/:scheduleId
 * 특정 스케줄을 삭제합니다.
 */
export const deleteSchedule = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {

    const userId = req.userId;
    
    if (!userId) {
      res.status(401).json({ message: '인증되지 않은 사용자입니다.' });
      return;
    }

    // 1. URL 파라미터에서 scheduleId 추출
    const scheduleId = parseInt(req.params.scheduleId, 10);

    // 2. [유효성 검사]
    if (isNaN(scheduleId)) {
      res.status(400).json({ message: '유효하지 않은 scheduleId 입니다.' });
      return;
    }

    // 3. 서비스 호출하여 스케줄 삭제
    const deletedCount = await scheduleService.deleteSchedule(scheduleId, userId);

    // 4. 서비스 결과에 따른 응답 처리
    if (deletedCount === 0) {
      // 삭제된 행이 없으면 -> 스케줄이 없거나, 삭제 권한이 없는 경우
      res.status(404).json({ message: '스케줄을 찾을 수 없거나 삭제할 권한이 없습니다.' });
      return;
    }

    // 5. 성공 응답 (204 No Content)
    res.status(204).send();

  } catch (error) {
    console.error('Error in removeSchedule controller:', error);
    res.status(500).json({ message: '서버 내부 오류가 발생했습니다.' });
  }
};