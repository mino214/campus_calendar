import axios from 'axios';
import apiClient from '../../components/apiClient';
import { fi } from 'date-fns/locale';

// FIXME: 현재 postman api url임. 변경시 실제 서버 api url로 변경
// 다른 crud api도 만들어야함

// ... ScheduleItem 인터페이스 정의는 동일 ...
export interface ScheduleItem {
  type: 'personal' | 'lecture'
  id: number;
  title: string;
  memo: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string; 
  type: 'lecture' | 'personal'; 
}

export interface DaySchedule {
  type: 'personal' | 'group'| 'lecture';
  id: number;
  title: string;
  memo: string | null;
  startTime: Date;
  endTime: Date;
  dayOfWeek: number;
  groupName?: string; // 그룹 일정일 때만 존재
}

// postman mock server api url
// const postmanApi = 'https://ba70b567-eb71-47cb-acb3-074808f4e356.mock.pstmn.io';

/**
 * 특정 날짜가 포함된 주의 시간표 데이터를 서버로부터 가져옵니다.
 * @param startDate - 데이터를 조회할 기준이 되는 날짜
 * @returns Promise<ScheduleItem[]> - 해당 주의 모든 일정 데이터 배열을 담은 Promise
 */
export const fetchWeeklySchedule = async (startDate: Date): Promise<ScheduleItem[]> => {
  try {
    const formattedDate = startDate.toISOString().split('T')[0];

    const response = await apiClient.get<ScheduleItem[]>(`/users/me/schedules/${formattedDate}/weeks`);

    // 성공 시, response.data를 그대로 반환
    // 데이터가 있으면 데이터 배열, 없으면 빈 배열([])
    return response.data;

  } catch (error) {
    console.error('주간 시간표 데이터를 가져오는 데 실패했습니다:', error);
    throw error;
  } 
};

// /users/me/schedules/:startTime/day
export const fetchDailySchedule = async (date: string): Promise<DaySchedule[]> => {
  try {
    const response = await apiClient.get(`/users/me/schedules/${date}/day`);
    console.log("Daily Response:", response.data);
    return response.data ?? [];
  } catch (error) {
    console.error("하루 일정 데이터를 가져오는 데 실패했습니다:", error);
    throw error;
  }
};

