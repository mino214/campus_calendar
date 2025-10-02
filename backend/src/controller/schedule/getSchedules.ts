import { Request, Response } from 'express';
import { findSchedulesByDate, findSchedulesForWeek } from '../../service/schedule/findSchedules';

import { AuthenticatedRequest } from '../../type/requestTypes';

/**
 * GET /users/me/schedules/:startTime/day
 * 특정 날짜부터 1주일간의 스케줄을 조회합니다.
 */
export const getDaySchedules = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  
  try {
    // 1. 인증 미들웨어를 통해 주입된 사용자 ID 가져오기
    const userId = req.userId;

    if (!userId) {
      // 이 경우는 보통 인증 미들웨어에서 먼저 처리되지만, 방어 코드로 추가
      res.status(401).json({ message: '인증되지 않은 사용자입니다.' });
      return;
    }

    // 2. URL 파라미터에서 날짜 가져오기
    const { startTime } = req.params;

    // 3. 날짜 형식 유효성 검사 (YYYY-MM-DD)
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    
    if (!dateRegex.test(startTime)) {
      res.status(400).json({ message: '잘못된 날짜 형식입니다. YYYY-MM-DD 형식을 사용해주세요.' });
      return;
    }

    // 4. 서비스 호출하여 데이터 조회
    const schedules = await findSchedulesByDate(userId, startTime);

    // 5. 조회 결과 응답
    res.status(200).json(schedules);

  } catch (error) {
    // 6. 예외 처리
    console.error('Error in getDaySchedules controller:', error);
    res.status(500).json({ message: '서버 내부 오류가 발생했습니다.' });
  }
};



/**
 * GET /users/me/schedules/:startTime/weeks
 * 특정 날짜부터 1주일간의 스케줄을 조회합니다.
 */
export const getWeekSchedules = async (req: AuthenticatedRequest, res: Response): Promise<void> => {

  try {

    const userId = req.userId; // 인증 미들웨어에서 추가된 userId
    
    if (!userId) {
      res.status(401).json({ message: '인증되지 않은 사용자입니다.' });
      return;
    }

    // 1. URL 파라미터에서 시작 시간을 가져옵니다.
    const { startTime } = req.params;

    // 2. 날짜 형식 유효성 검사 (YYYY-MM-DD)
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    
    if (!dateRegex.test(startTime)) {
      res.status(400).json({ message: '잘못된 날짜 형식입니다. YYYY-MM-DD 형식을 사용해주세요.' });
      return;
    }

    // 3. 서비스 호출
    const schedules = await findSchedulesForWeek(userId, startTime);

    // 4. 조회 결과 응답
    res.status(200).json(schedules);

  } catch (error) {
    console.error('Error in getWeekSchedules controller:', error);
    res.status(500).json({ message: '서버 내부 오류가 발생했습니다.' });
  }
};