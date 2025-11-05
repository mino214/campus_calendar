// controllers/lecture.controller.ts
import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../../type/requestTypes';
import * as scheduleService from '../../../service/schedule';

/**
 * 특정 수업 일정 수정
 */
export const updateLecture = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.userId as number;
    
    // 1. URL 파라미터에서 lectureId 추출 (숫자로 변환)
    const lectureId = parseInt(req.params.lectureId, 10);
    if (isNaN(lectureId)) {
      return res.status(400).json({ message: '유효하지 않은 수업 ID입니다.' });
    }

    // 2. Request Body에서 데이터 추출
    const { title, memo, startTime, endTime, dayOfWeek } = req.body;

    // 3. 필수 값 검증
    if (!title || !startTime || !endTime || dayOfWeek === undefined || dayOfWeek === null) {
      return res.status(400).json({ message: '필수 값이 누락되었습니다. (title, startTime, endTime, dayOfWeek)' });
    }

    // 4. Service로 전달할 DTO 객체 생성
    const lectureData = {
      title,
      memo: memo || null,
      startTime,
      endTime,
      dayOfWeek: Number(dayOfWeek)
    };

    // 5. 서비스 로직 실행
    const updatedLecture = await scheduleService.updateLecture(
      userId, 
      lectureId, 
      lectureData
    );

    // 6. 수정된 자원(수업)을 200 OK 상태와 함께 반환
    res.status(200).json(updatedLecture);

  } catch (error: any) {
    // 7. 서비스에서 "NOT_FOUND" 에러를 던진 경우 404 처리
    if (error.message === 'NOT_FOUND') {
      return res.status(404).json({ message: '수업을 찾을 수 없거나 수정 권한이 없습니다.' });
    }
    console.error(error);
    res.status(500).json({ message: '서버 내부 오류가 발생했습니다.' });
  }
};