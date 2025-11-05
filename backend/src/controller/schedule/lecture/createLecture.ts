import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../../../type/requestTypes';
import * as scheduleService from '../../../service/schedule';

// [기존] getMyLectures 함수 ...
export const getMyLectures = async (/* ... */) => {
  // ... (이전 코드와 동일)
};

// [신규] createMyLecture 함수
/**
 * 새 수업 일정 생성
 */
export const createLecture = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.userId as number;
    
    // 1. Request Body에서 데이터 추출
    const { title, memo, startTime, endTime, dayOfWeek } = req.body;

    // 2. 필수 값 검증
    if (!title || !startTime || !endTime || dayOfWeek === undefined || dayOfWeek === null) {
      return res.status(400).json({ message: '필수 값이 누락되었습니다. (title, startTime, endTime, dayOfWeek)' });
    }

    // 3. Service로 데이터 전달
    const lectureData = {
      title,
      memo: memo || null, // memo가 없으면 null
      startTime, // 'HH:MI'
      endTime,   // 'HH:MI'
      dayOfWeek: Number(dayOfWeek) // dayOfWeek가 문자열로 올 경우를 대비
    };

    // 4. 서비스 로직 실행
    const newLecture = await scheduleService.createLecture(userId, lectureData);

    // 5. 생성된 자원(수업)을 201 Created 상태와 함께 반환
    res.status(201).json(newLecture);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: '서버 내부 오류가 발생했습니다.' });
  }
};