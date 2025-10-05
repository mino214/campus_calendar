// 공통 타입(응답/요청 데이터 등)을 정의
// api/types.ts
export interface ScheduleItemDTO {
  id: number;
  title: string;
  memo: string;
  day_of_week: number;
  start_time: string; // ISO 8601
  end_time: string;   // ISO 8601
}

export interface ScheduleItem {
  id: number;
  title: string;
  memo: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
}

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
    lectureid : number
    title : string;
    memo : string; 
    day_of_week : number;  
    start_time :  string; 
    end_time :  string;
}