import type { NativeStackScreenProps } from '@react-navigation/native-stack';

// navigation/types.ts,  스케줄 네비게이션 파라미터 타입 정의
export type ScheduleParamList = {
  TimetableMain: undefined;
  Timetable: undefined;
  AddSchedule: undefined;
  AddScheduleTime: { title: string; memo: string };
  ModifySchedule: { id: number; title: string; memo: string; startTime: string; endTime: string };
  Lecture: undefined;
  AddLecture: {title: string, memo: string, startTime: string, endTime: string, dayOfWeek: number};
  ModifyLecture: {id: number, title: string, memo: string, startTime: string, endTime: string, dayOfWeek: number};
};

export type EditScheduleScreenProps = NativeStackScreenProps<ScheduleParamList, 'ModifySchedule'>;
export type EditScheduleTimeScreenProps = NativeStackScreenProps<ScheduleParamList, 'AddScheduleTime'>;
export type TimetableScreenProp = NativeStackScreenProps<ScheduleParamList, 'Timetable'>;

export type LectureScreenProp = NativeStackScreenProps<ScheduleParamList, 'Lecture'>;
