// 응답으로 보낼 스케줄 데이터의 타입 정의
// export interface Schedule {
//   id: number;
//   title: string;
//   memo: string;
//   startTime: Date;
//   endtime: Date;
//   dayOfWeek: number;
// }

// 응답으로 보낼 1주일치 일정 데이터
export interface Schedule {
  type: 'personal' | 'lecture';
  id: number;
  title: string;
  memo: string | null;
  startTime: string; // 'YYYY-MM-DDTHH:MM:SSZ' 형식의 ISO 문자열
  endTime: string;   // 'YYYY-MM-DDTHH:MM:SSZ' 형식의 ISO 문자열
  dayOfWeek: number;
}

// 하루치 일정 데이터
export interface DaySchedule {
  type: 'personal' | 'group';
  id: number;
  title: string;
  memo: string | null;
  startTime: Date;
  endTime: Date;
  dayOfWeek: number;
  groupName?: string; // 그룹 일정일 때만 존재
}

// DTO(Data Transfer Object)로 데이터 타입을 명확하게 정의하면 좋습니다.
export interface ScheduleCreateInput {
  userId: number;
  startTime: string;
  endTime: string;
  title: string;
  memo?: string; // memo는 선택사항일 수 있으므로 '?'를 붙입니다.
}

// 수정 요청 시 Body에 담길 데이터 타입 (모든 속성은 선택사항)
export interface ScheduleUpdateInput {
  startTime?: string;
  endTime?: string;
  title?: string;
  memo?: string;
}

export interface UserProfile {
  nickname: string;
  email: string;
  profileImage: string | null;
}

export interface UserFriend {
  friendId: number;
  nickname: string;
  profileImage: string | null;
}

export interface UserSearchResult {
  userId: number;
  userName: string;
  email: string;
  profileImage: string | null;
}
  
export interface UserGroup {
  groupId: number;
  groupName: string;
  profileImage: string | null;
  description: string | null;
}

export interface GroupMember {
  id: number;
  profileImage: string | null;
  nickname: string;
}

export interface GroupComment {
  id: number;
  groupId: number;
  userId: number;
  content: string;
  userName: string;
}

export interface Alarm {
  id: number;
  type: 'notice_changed' | 'appointment_created' | 'appointment_confirmed';
  groupId: number;
  appointmentId: number | null;
}