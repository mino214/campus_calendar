import apiClient from '../../../components/apiClient';

export interface Lecture {
  id: number;
  title: string;
  memo: string;
  dayOfWeek: number; 
  startTime: string; // hh:mi
  endTime: string;  // hh:mi
}

/**
 * 특정 날짜가 포함된 주의 시간표 데이터를 서버로부터 가져옵니다.
 * @param startDate - 데이터를 조회할 기준이 되는 날짜
 * @returns Promise<ScheduleItem[]> - 해당 주의 모든 일정 데이터 배열을 담은 Promise
 */
export const getLectures = async (): Promise<Lecture[]> => {
  try {

    const response = await apiClient.get<Lecture[]>(`/users/me/lectures`);

    // 성공 시, response.data를 그대로 반환
    // 데이터가 있으면 데이터 배열, 없으면 빈 배열([])
    return response.data;

  } catch (error) {
    console.error('수업 시간표 데이터를 가져오는 데 실패했습니다:', error);
    throw error;
  } 
};
