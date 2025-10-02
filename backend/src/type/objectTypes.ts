// 응답으로 보낼 스케줄 데이터의 타입 정의
export interface Schedule {
  id: number;
  title: string;
  startTime: Date;
  endtime: Date;
  dayOfWeek: number;
}