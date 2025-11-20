import type { NativeStackScreenProps } from '@react-navigation/native-stack';

export type ScheduleParamList = {
  TimetableMain: undefined;
  Timetable: undefined;
  AddSchedule: undefined;
  AddScheduleTime: { title: string; memo: string };
  ModifySchedule: { id: number; title: string; memo: string; startTime: string; endTime: string };
  Lecture: undefined;
  AddLecture: undefined;
  ModifyLecture: {id: number, title: string, memo: string, startTime: string, endTime: string, dayOfWeek: number};
  UploadLectureImg: undefined;
  AddLectureBulk: { timetableData: { [key: string]: Array<{ start_time: string; duration_hours: number; info: string }> } };
};

export type EditScheduleScreenProps = NativeStackScreenProps<ScheduleParamList, 'ModifySchedule'>;
export type EditScheduleTimeScreenProps = NativeStackScreenProps<ScheduleParamList, 'AddScheduleTime'>;
export type TimetableScreenProp = NativeStackScreenProps<ScheduleParamList, 'Timetable'>;

export type LectureScreenProp = NativeStackScreenProps<ScheduleParamList, 'Lecture'>;
export type EditLectureScreenProp = NativeStackScreenProps<ScheduleParamList, 'ModifyLecture'>;
export type AddLectureScreenProp = NativeStackScreenProps<ScheduleParamList, 'AddLecture'>;
export type AddLectureBulkScreenProp = NativeStackScreenProps<ScheduleParamList, 'AddLectureBulk'>;
