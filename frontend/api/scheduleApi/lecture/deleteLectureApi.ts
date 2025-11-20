import axios from 'axios';
import apiClient from '../../../components/apiClient';

export const deleteLecture = async (lectureId: number) => {
  try {

    const response = await apiClient.delete(`/users/me/lectures/${lectureId}`);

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