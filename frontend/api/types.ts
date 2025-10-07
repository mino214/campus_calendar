// 공통 타입(응답/요청 데이터 등)을 정의
// api/types.ts

// api/types.ts

/** 친구 데이터 구조 */
export interface Friend {
  friendId: number;
  nickname: string;
  profileImage?: string; // 프로필 이미지 없을 수도 있음
}

/** 강의 데이터 구조 **/
export interface Lecture {
    UniCode : string;
    lectureId : number
    title : string;
    memo : string; 
    day_of_week : number;  
    start_time :  string; 
    end_time :  string;
}

// 일정 데이터 구조 (요청용) 
export interface PostSchedule {
  title: string;
  memo: string;
  startTime: string;
  endTime: string;
};

/** 서버에서 받아온 일정 아이템 (응답용) */
export interface ScheduleItem {
  id: number;
  title: string;
  memo: string;
  day_of_week : number;  
  start_time :  string; 
  end_time :  string;
};

/** User 데이터 구조  **/
export interface User {
  userId: number;
  email: string;
  nickname: string;
  profileImage?: string;
  // 토큰 등 기타 정보는 내가 하는게 아니라서 일단 제외
};

// 유저 Day 스케줄(강민석 임의 작성)
export type ScheduleCategory = 'lecture' | 'group' | 'personal'; 
export interface DayScheduleItem {
  id: number;
  title: string;
  memo: string;
  category: ScheduleCategory;
  day_of_week: number;  
  start_time: string;  
  end_time: string;     
}