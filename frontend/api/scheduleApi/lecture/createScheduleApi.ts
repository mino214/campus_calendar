import axios from 'axios';
import apiClient from '../../../components/apiClient';

export interface PostLecture {
  title: string;
  memo: string;
  startTime: string;
  endTime: string;
  dayOfWeek: number;
}

/**
 * 새로운 일정을 서버에 등록하는 함수
 * @param {object} scheduleData - 등록할 일정 데이터
 * @param {string} scheduleData.title - 일정 제목
 * @param {string} scheduleData.memo - 일정 메모
 * @param {Date | string} scheduleData.startTime - 시작 시간 (Date 객체 또는 ISO 문자열)
 * @param {Date | string} scheduleData.endTime - 종료 시간 (Date 객체 또는 ISO 문자열)
 */
export const createLecture = async (lectureData : PostLecture) => {
  try {
    // 1. 요청할 데이터 (함수 인자로 받은 객체)
    const dataToSend = {
      title: lectureData.title,
      memo: lectureData.memo,
      startTime: lectureData.startTime,
      endTime: lectureData.endTime,
      dayOfWeek: lectureData.dayOfWeek
    };

    // 2. /users/me/schedules 엔드포인트에 POST 요청
    const response = await apiClient.post('/users/me/lectures', dataToSend);

    // 3. 요청 성공 시 서버로부터 받은 데이터 반환
    console.log('✅ 일정 등록 성공:', response.data);
    return response.data;

  } catch (error) {
    // 4. 요청 실패 시 에러 처리
    console.error('🚫 일정 등록 실패:', error);
    // 실제 앱에서는 에러 상태를 관리하거나 사용자에게 알림을 보여줄 수 있습니다.
    throw error;
  }
};