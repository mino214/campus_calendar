import { Response } from 'express';

import { AuthenticatedRequest } from '../../type/requestTypes';

import * as scheduleService from '../../service/schedule';

// ... 기존의 get... 함수들 ...

/**
 * POST /users/me/schedules
 * 새로운 스케줄을 생성합니다.
 */
export const createSchedule = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {

    const userId = req.userId;

    if (!userId) {
      res.status(401).json({ message: '인증되지 않은 사용자입니다.' });
      return;
    }

    // 1. Request Body에서 데이터 추출
    const { startTime, endTime, title, memo } = req.body;

    // 2. [필수 값 검증]
    if (!startTime || !endTime || !title) {
      res.status(400).json({ message: 'startTime, endTime, title은 필수 항목입니다.' });
      return;
    }
    
    // 3. (선택) 더 정교한 유효성 검사
    // 예: startTime이 endTime보다 늦는 경우, 날짜 형식이 올바른지 등
    if (new Date(startTime) > new Date(endTime)) {
      res.status(400).json({ message: '시작 시간은 종료 시간보다 빠를 수 없습니다.' });
      return;
    }

    // 4. 서비스 호출하여 스케줄 생성
    const newSchedule = await scheduleService.createSchedule({
      userId,
      startTime,
      endTime,
      title,
      memo
    });

    if (!newSchedule) {
      res.status(404).json({ message: '스케줄을 생성할 권한이 없습니다.' });
      return;
    }

    // 5. 성공 응답 (201 Created)
    res.status(201).json(newSchedule);

  } catch (error) {
    console.error('Error in postSchedule controller:', error);
    res.status(500).json({ message: '서버 내부 오류가 발생했습니다.' });
  }
};