import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../../../type/requestTypes';
import * as scheduleService from '../../../service/schedule';

/**
 * 유저의 모든 수업 반복 시작/종료일 일괄 수정
 */
export const updateAllLecturesRepeatDate = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.userId as number;
    
    // 1. Request Body에서 날짜 추출 (typo 수정)
    const { repeatStartDate, repeatEndDate } = req.body;

    // 2. 날짜 형식 및 유효성 검증
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    
    if (!dateRegex.test(repeatStartDate) || isNaN(new Date(repeatStartDate).getTime())) {
      res.status(400).json({ message: '날짜 형식이 잘못되었거나 유효하지 않은 날짜입니다. (YYYY-MM-DD)' });
      return;
    }

    if (!dateRegex.test(repeatEndDate) || isNaN(new Date(repeatEndDate).getTime())) {
      res.status(400).json({ message: '날짜 형식이 잘못되었거나 유효하지 않은 날짜입니다. (YYYY-MM-DD)' });
      return;
    }

    // 3. 서비스 로직 실행
    const updatedCount = await scheduleService.updateAllLecturesRepeatDate(
      userId, 
      repeatStartDate, 
      repeatEndDate
    );

    // 4. 수정된 건수(row count)를 응답
    res.status(200).json({
      message: '수업 반복 날짜가 성공적으로 일괄 수정되었습니다.',
      updatedCount: updatedCount 
    });

  } catch (error: any) {
    console.error(error);
    res.status(500).json({ message: '서버 내부 오류가 발생했습니다.' });
  }
};
