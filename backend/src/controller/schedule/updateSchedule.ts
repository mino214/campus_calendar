import { Response } from 'express';

import { AuthenticatedRequest } from '../../type/requestTypes';

import * as scheduleService from '../../service/schedule';


/**
 * PUT /users/me/schedules/:scheduleId
 * 특정 스케줄을 수정합니다.
 */
export const updateSchedule = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId;

    if (!userId) {
      res.status(401).json({ message: '인증되지 않은 사용자입니다.' });
      return;
    }

    // 1. URL 파라미터와 Request Body에서 데이터 추출
    const scheduleId = parseInt(req.params.scheduleId, 10);
    const updateData = req.body;

    // 2. [유효성 검사] 숫자인지
    if (isNaN(scheduleId)) {
      res.status(400).json({ message: '유효하지 않은 scheduleId 입니다.' });
      return;
    }

    // updateData의 key(속성)만을 추출해서 배열로 만듦.
    // 속성이 하나도 없는 경우 예외처리
    if (Object.keys(updateData).length === 0) {
      res.status(400).json({ message: '수정할 내용을 보내주세요.' });
      return;
    }

    // 3. 서비스 호출하여 스케줄 수정
    const updatedSchedule = await scheduleService.updateSchedule(scheduleId, userId, updateData);

    // 4. 서비스 결과에 따른 응답 처리
    if (!updatedSchedule) {
      // 스케줄이 없거나, 수정 권한이 없는 경우
      res.status(404).json({ message: '스케줄을 찾을 수 없거나 수정할 권한이 없습니다.' });
      return;
    }

    // 5. 성공 응답 (200 OK)
    res.status(200).json(updatedSchedule);

  } catch (error) {
    console.error('Error in putSchedule controller:', error);
    res.status(500).json({ message: '서버 내부 오류가 발생했습니다.' });
  }
};