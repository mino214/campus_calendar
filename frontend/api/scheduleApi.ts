// api/scheduleApi.ts
import instance  from './axiosInstance'; // 공통 axios 인스턴스
import type { PostSchedule, ScheduleItem, ScheduleCategory, DayScheduleItem } from './types';

/** 🔧 (옵션) 서버가 snake_case를 줄 수도 있으니 안전하게 정규화 */
const toScheduleItem = (it: any): ScheduleItem => ({
  id: it.id ?? it.scheduleId ?? 0,
  title: it.title ?? it.name ?? 'Untitled',
  memo: it.memo ?? '',
  day_of_week: it.dayOfWeek ?? it.day_of_week ?? 0,
  start_time: it.startTime ?? it.start_time ?? '',
  end_time: it.endTime ?? it.end_time ?? '',
});

// ==============================

/**
 * 새로운 일정을 서버에 등록
 */
export const createSchedule = async (scheduleData: PostSchedule): Promise<ScheduleItem> => {
  const res = await instance.post('/users/me/schedules', scheduleData);
  // 서버가 단일 객체를 준다고 가정. 필요 시 toScheduleItem(res.data)로 매핑
  return toScheduleItem(res.data);
};

// ==============================

/**
 * 특정 ID의 일정을 삭제
 */
export const deleteSchedule = async (scheduleId: number): Promise<void> => {
  if (!scheduleId) throw new Error('scheduleId는 필수입니다.');
  await instance.delete(`/users/me/schedules/${scheduleId}`);
};

// ==============================

/**
 * 특정 날짜(YYYY-MM-DD)의 "하루치" 일정 조회
 * 명세: GET /users/me/schedules/{startTime}/day
 */

// 강민석 임의 작성 부분 
const toDayScheduleItem = (it: any): DayScheduleItem => ({
  id: it.id ?? it.scheduleId ?? 0,
  title: it.title ?? it.name ?? 'Untitled',
  memo: it.memo ?? '',
  category: (it.category as ScheduleCategory) ?? 'personal',
  day_of_week: it.day_of_week ?? it.dayOfWeek, // 없어도 되면 그대로 undefined 허용
  start_time: it.start_time ?? it.startTime ?? '',
  end_time: it.end_time ?? it.endTime ?? '',
});

/** 특정 날짜(YYYY-MM-DD)의 하루치 일정 조회 */
export const fetchDailySchedule = async (dateYYYYMMDD: string): Promise<DayScheduleItem[]> => {
  const res = await instance.get(`/users/me/schedules/${dateYYYYMMDD}/day`);
  const data = Array.isArray(res.data) ? res.data : res.data?.schedules ?? [];
  return data.map(toDayScheduleItem);
};


// ==============================

/**
 * 특정 날짜가 포함된 "한 주" 일정 조회
 * 명세: GET /users/me/schedules/{startTime}/weeks
 */
export const fetchWeeklySchedule = async (date: string | Date): Promise<ScheduleItem[]> => {
  const dateStr = typeof date === "string" ? date : date.toISOString().slice(0, 10);
  const res = await instance.get(`/users/me/schedules/${dateStr}/weeks`);
  return res.data;
};

// ==============================

/**
 * 특정 ID의 일정을 수정 (PUT: 전항목 교체 명세 기준)
 */
export const updateSchedule = async (
  scheduleId: number,
  scheduleData: PostSchedule
): Promise<ScheduleItem> => {
  if (!scheduleId) throw new Error('scheduleId는 필수입니다.');
  const res = await instance.put(`/users/me/schedules/${scheduleId}`, scheduleData);
  return toScheduleItem(res.data);
};

// ==============================

