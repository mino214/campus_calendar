import { Request, Response } from 'express'; // nextFunction 제외
import { AuthenticatedRequest } from '../../../type/requestTypes';
import * as scheduleService from '../../../service/schedule';

/**
 * 여러 수업 일정 일괄 생성 (Bulk Insert)
 */
export const createLecturesBulk = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.userId as number;
    
    // 1. Request Body에서 데이터 배열 추출
    const lectures = req.body;

    // 2. Body가 배열인지, 비어있지 않은지 검증
    if (!Array.isArray(lectures) || lectures.length === 0) {
      return res.status(400).json({ 
        message: '요청 본문은 비어 있지 않은 배열이어야 합니다.' 
      });
    }

    // 3. (간단한) 배열 내부 데이터 검증 (필요시 더 정교하게)
    for (const lecture of lectures) {
      if (!lecture.title || !lecture.startTime || !lecture.endTime || lecture.dayOfWeek === undefined) {
        return res.status(400).json({ 
          message: '배열의 모든 항목은 title, startTime, endTime, dayOfWeek를 포함해야 합니다.'
        });
      }
    }

    // 4. 서비스 로직 실행
    const newLectures = await scheduleService.createLecturesBulk(userId, lectures);

    // 5. 생성된 자원(수업들)을 201 Created 상태와 함께 반환
    res.status(201).json(newLectures);

  } catch (error: any) {
    // 6. [요청사항] 에러 발생 시 next() 대신 직접 500 응답
    console.error('Bulk create lectures error:', error);
    res.status(500).json({ 
      message: error.message || '서버 내부 오류가 발생했습니다.' 
    });
  }
};