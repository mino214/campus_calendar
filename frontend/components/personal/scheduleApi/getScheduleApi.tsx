import axios from 'axios';

// FIXME: 현재 postman api url임. 변경시 실제 서버 api url로 변경
// 다른 crud api도 만들어야함

// ... ScheduleItem 인터페이스 정의는 동일 ...
export interface ScheduleItem {
  id: number;
  name: string;
  location: string;
  day: number;
  startTime: number;
  endTime: number;
  color: string;
}

// postman mock server api url
const postmanApi = 'https://ba70b567-eb71-47cb-acb3-074808f4e356.mock.pstmn.io';

/**
 * 특정 날짜가 포함된 주의 시간표 데이터를 서버로부터 가져옵니다.
 * @param startDate - 데이터를 조회할 기준이 되는 날짜
 * @returns Promise<ScheduleItem[]> - 해당 주의 모든 일정 데이터 배열을 담은 Promise
 */
export const fetchWeeklySchedule = async (startDate: Date): Promise<ScheduleItem[]> => {
  try {
    const formattedDate = startDate.toISOString().split('T')[0];

    const response = await axios.get<ScheduleItem[]>(`${postmanApi}/schedule/weekly`, {
      params: {
        startDate: formattedDate,
      },
    });

    // 성공 시, response.data를 그대로 반환
    // 데이터가 있으면 데이터 배열, 없으면 빈 배열([])
    return response.data;

  } catch (error) {
    console.error('주간 시간표 데이터를 가져오는 데 실패했습니다:', error);
    throw error;
  }
};

