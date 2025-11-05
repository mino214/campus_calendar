import { Request, Response} from 'express';
import { AuthenticatedRequest } from '../../../type/requestTypes';
import * as scheduleService from '../../../service/schedule';

/**
 * 특정 수업 일정 삭제
 */
export const deleteLecture = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.userId as number;
    
    // 1. URL 파라미터에서 lectureId 추출 (숫자로 변환)
    const lectureId = parseInt(req.params.lectureId, 10);
    if (isNaN(lectureId)) {
      return res.status(400).json({ message: '유효하지 않은 수업 ID입니다.' });
    }

    // 2. 서비스 로직 실행 (삭제)
    await scheduleService.deleteLecture(userId, lectureId);

    // 3. 성공 시 204 No Content 응답
    // 204 응답은 본문(body)을 포함하지 않는 것이 표준입니다.
    res.status(204).send();

  } catch (error: any) {
    // 4. 서비스에서 "NOT_FOUND" 에러를 던진 경우 404 처리
    if (error.message === 'NOT_FOUND') {
      return res.status(404).json({ message: '수업을 찾을 수 없거나 삭제 권한이 없습니다.' });
    }
    console.error(error);
    res.status(500).json({ message: '서버 내부 오류가 발생했습니다.' });
  }
};