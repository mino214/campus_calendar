// 공통 타입(응답/요청 데이터 등)을 정의
// api/types.ts

/** 친구 데이터 구조 */
export interface Friend {
  friendId: number;
  nickname: string;
  profileImage?: string; // 프로필 이미지 없을 수도 있음
}

// 현재 로그인한 유저 정보 
export interface MeUser {
  nickname: string;
  userId: number;
  email: string;
  profileImage: string | null;
}

/** 강의 데이터 구조 **/
export interface Lecture {
  UniCode: string;
  lectureId: number
  title: string;
  memo: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
}

// 일정 데이터 구조 (요청용) 
export interface PostSchedule {
  title: string;
  memo: string;
  startTime: string;
  endTime: string;
};

// -------------------------------------------- 그룹 관련 타입들
export interface UserGroup {
  groupId: number;
  groupName: string;
  profileImage: string | null;
  description: string | null;
}

// 그룹 게시판 관련 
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

// 그룹 일정 생성, 수정, 보기
export interface GroupSchedule {
  id: number;
  groupId: number;
  title: string;
  memo?: string | null;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
}

export type CreateGroupScheduleDto = {
  title: string;
  memo?: string | null;
  dayOfWeek: number;
  startTime: string;
  endTime: string;

  members: {
    userId: number;
  }[];
};

export interface UpdateGroupScheduleDto {
  title?: string;
  memo?: string | null;
  dayOfWeek?: number;
  startTime?: string;
  endTime?: string;

  members?: {
    userId: number;
  }[];
}

export type GroupScheduleMember = {
  userId: number;
  userName: string;
};

// 알람
export interface Alarm {
  id: number;
  type: 'notice_changed' | 'appointment_created' | 'appointment_confirmed';
  groupId: number;
  appointmentId: number | null;
}

// 공지
export interface Notice {
  id: number,
  groupId: number,
  content: string,
  createdAt: string
}

// --------------------------------------------------- 투표 및 약속 생성 자동 추천
export interface CreateAppointmentDto {
  title: string,
  memo: string | null,

  // 선호 하는 시간 
  preferStartTime: string,
  preferEndTime: string,

  groupId: number,

  // 총 활동 예정인 시간 
  activityTime: number,

  // 탐색 시간 및 종료 날짜 
  startSearchDate : string, 
  endSearchDate : string,

  members?: {
    userId: number;
  }[];
}


// AI 응답 
export interface AppointmentCandidateResponse {
  candidateId: number;
  startTime: string;
  endTime: string; 
  dayOfWeek: number;
  // reason: string;     // 추천 이유
}

export interface AppointmentDetail {
  appointment: {
    title: string;
    memo: string | null;
    creatorId: number;
    creatorName: string;
  };
  candidates: {
    id: number;
    startTime: string; // ISO
    endTime: string;   // ISO
    dayOfWeek: number;
  }[];
}

// 후보 확정 
export interface ConfirmAppointmentDto {
  candidateId: number;
}

export interface ConfirmAppointmentResult {
  success: boolean;
  error?: 'NOT_FOUND' | 'FORBIDDEN' | 'DB_ERROR'; // 에러 났을때 쉽게 알기 위해서 
  scheduleId?: number;
}

// 투표 조회
export interface MyVoteResponse {
  candidateId?: number | null;
}

// 투표 요청 
export interface VoteCandidateDto {
  candidateId: number;
}

// 투표 응답 
export interface VoteResult {
  success: boolean;
  error?: 'NOT_FOUND' | 'FORBIDDEN' | 'DB_ERROR';
}

// 각 투표의 투표 수 조회
export interface VoteCount {
  candidateId: number;
  voteCount: number;
}
export type VoteCountResponse = VoteCount[];