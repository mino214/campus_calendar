import type { NativeStackScreenProps } from '@react-navigation/native-stack';

export type ScheduleParamList = {
  TimetableMain: undefined,
  Timetable: undefined,
  AddSchedule: undefined,
  AddScheduleTime: undefined,
  // EditSchedule 스크린은 'scheduleId'라는 숫자를 받는다고 정의
  ModifySchedule: { id: number, name: string, location: string };
};

export type EditScheduleScreenProps = NativeStackScreenProps<ScheduleParamList, 'ModifySchedule'>;
export type TimetableScreenProp = NativeStackScreenProps<ScheduleParamList, 'Timetable'>;