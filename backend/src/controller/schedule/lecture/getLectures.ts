import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../../../type/requestTypes';
import * as scheduleService from '../../../service/schedule';

// GET /users/me/lectures
export const getLectures = async (req: AuthenticatedRequest, res: Response) => {
  try {
    // validateToken 미들웨어가 req.userId를 주입한다고 가정
    const userId = req.userId as number;

    if (!userId) {
      // 미들웨어를 통과했지만 userId가 없는 경우 (타입 가드)
      return res.status(401).json({ message: '유저 인증 정보가 없습니다.' });
    }

    // 서비스 레이어에 유저 ID를 전달하여 수업 목록 조회
    const lectures = await scheduleService.findLectures(userId);
    
    // 조회된 결과를 클라이언트에 반환
    res.status(200).json(lectures);

  } catch (error) {
    console.error('Error in getLectures controller:', error);
    res.status(500).json({ message: '서버 내부 오류가 발생했습니다.' });
  }
};