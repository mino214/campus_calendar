import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../../../type/requestTypes';
import * as scheduleService from '../../../service/schedule';

/**
 * 유저의 수업 반복 시작/종료일 조회
 */
export const getLectureRepeatDate = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.userId as number;

    // 1. 서비스 로직 실행
    const repeatDate = await scheduleService.findLectureRepeatDate(userId);

    // 2. 조회된 날짜 반환
    res.status(200).json(repeatDate);

  } catch (error: any) {
    // 3. 서비스에서 "NOT_FOUND" 에러를 던진 경우 404 처리
    // (유저가 아직 수업을 하나도 생성하지 않은 경우)
    if (error.message === 'NOT_FOUND') {
      return res.status(404).json({ message: '설정된 수업 반복 날짜가 없습니다. 수업을 먼저 생성해주세요.' });
    }
    console.error(error);
    res.status(500).json({ message: '서버 내부 오류가 발생했습니다.' });
  }
};