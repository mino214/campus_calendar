import apiClient from '../../../components/apiClient';

export interface PostLectureBulk {
  title: string;
  memo?: string;
  startTime: string;
  endTime: string;
  dayOfWeek: number;
}

/**
 * 여러 수업을 일괄 등록하는 함수
 * @param {PostLectureBulk[]} lecturesData - 등록할 수업 데이터 배열
 */
export const createLecturesBulk = async (lecturesData: PostLectureBulk[]) => {
  try {
    // /users/me/lectures/bulk 엔드포인트에 POST 요청
    const response = await apiClient.post('/users/me/lectures/bulk', lecturesData);

    // 요청 성공 시 서버로부터 받은 데이터 반환
    console.log('✅ 수업 일괄 등록 성공:', response.data);
    return response.data;

  } catch (error) {
    // 요청 실패 시 에러 처리
    console.error('🚫 수업 일괄 등록 실패:', error);
    throw error;
  }
};

