import axios from 'axios';

const apiClient = axios.create({
  baseURL: 'https://your-api-server.com',
  headers: {
    'Content-Type': 'application/json',
  }
});

/**
 * 특정 ID의 일정을 삭제하는 함수
 * @param {number} scheduleId - 삭제할 일정의 ID
 */
export const deleteSchedule = async (scheduleId: number) => {
  if (!scheduleId) {
    console.error('🚫 Error: scheduleId는 필수입니다.');
    return;
  }

  try {
    // 1. /users/me/schedules/{scheduleId} 엔드포인트에 DELETE 요청
    // DELETE 요청은 보통 body가 필요 없습니다.
    const response = await apiClient.delete(`/users/me/schedules/${scheduleId}`);

    // 2. 요청 성공 시 (보통 204 No Content 또는 성공 메시지가 반환됨)
    console.log(`✅ 일정(ID: ${scheduleId}) 삭제 성공`);
    return response.data; // 서버가 응답으로 데이터를 보냈을 경우를 위해 반환

  } catch (error) {
    // 3. 요청 실패 시 에러 처리
    console.error(`🚫 일정(ID: ${scheduleId}) 삭제 실패:`, error);
    throw error;
  }
};