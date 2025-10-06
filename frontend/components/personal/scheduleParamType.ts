import type { NativeStackScreenProps } from '@react-navigation/native-stack';

export type ScheduleParamList = {
  TimetableMain: undefined,
  Timetable: undefined,
  AddSchedule: undefined,
  AddScheduleTime: { title: string, memo: string },
  // EditSchedule 스크린은 'scheduleId'라는 숫자를 받는다고 정의
  ModifySchedule: { id: number, title: string, memo: string, startTime: string, endTime: string };
};

export type EditScheduleScreenProps = NativeStackScreenProps<ScheduleParamList, 'ModifySchedule'>;
export type EditScheduleTimeScreenProps = NativeStackScreenProps<ScheduleParamList, 'AddScheduleTime'>;
export type TimetableScreenProp = NativeStackScreenProps<ScheduleParamList, 'Timetable'>;