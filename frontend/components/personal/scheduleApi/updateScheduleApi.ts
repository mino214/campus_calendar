import axios from 'axios';

const apiClient = axios.create({
  baseURL: 'https://your-api-server.com',
  headers: {
    'Content-Type': 'application/json',
  }
});

export interface PostSchedule {
  title: string;
  memo: string;
  startTime: string;
  endTime: string;
}

/**
 * 특정 ID의 일정을 수정하는 함수
 * @param {string} scheduleId - 수정할 일정의 ID
 * @param {object} scheduleData - 수정할 일정 데이터
 * @param {string} [scheduleData.title] - 수정할 일정 제목 (선택)
 * @param {string} [scheduleData.memo] - 수정할 일정 메모 (선택)
 * @param {Date | string} [scheduleData.startTime] - 수정할 시작 시간 (선택)
 * @param {Date | string} [scheduleData.endTime] - 수정할 종료 시간 (선택)
 */
export const updateSchedule = async (scheduleId: number, scheduleData: PostSchedule) => {
  // 요청할 데이터가 비어있는지 확인
  if (!scheduleId || !scheduleData) {
    console.error('🚫 Error: scheduleId와 scheduleData는 필수입니다.');
    return;
  }
  
  try {
    // 1. /users/me/schedules/{scheduleId} 엔드포인트에 PUT 요청
    const response = await apiClient.put(`/users/me/schedules/${scheduleId}`, scheduleData);

    // 2. 요청 성공 시 서버로부터 받은 데이터 반환
    console.log(`✅ 일정(ID: ${scheduleId}) 수정 성공:`, response.data);
    return response.data;

  } catch (error) {
    // 3. 요청 실패 시 에러 처리
    console.error(`🚫 일정(ID: ${scheduleId}) 수정 실패:`, error);
    throw error;
  }
};