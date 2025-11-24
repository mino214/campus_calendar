export interface Appointment {
  title: string
  memo: string | null
  preferStartTime: string // 'hh:mi'
  preferEndTime: string
  activityTime: number
  startSearchDate: string // 'yyyy-mm-dd'
  endSearchDate: string 
}

/**
 * DB에서 조회한 '수업' 정보 (camelCase)
 * 'time' -> 'hh:mi' (요청사항 반영)
 * 'date' -> 'yyyy-mm-dd' (요청사항 반영)
 */
export interface LectureFromDB {
  id: number;
  userId: number;
  startTime: string;   // 'hh:mi'
  endTime: string;     // 'hh:mi'
  dayOfWeek: number;   // 0(월) ~ 6(일) (요청사항 반영)
  repeatStart: string; // 'yyyy-mm-dd'
  repeatEnd: string;   // 'yyyy-mm-dd'
}

/**
 * DB에서 조회한 '개인/그룹 일정' 정보 (camelCase)
 * 'timestamptz' -> Date 객체
 */
export interface BaseScheduleFromDB {
  userId: number;
  startTime: Date;
  endTime: Date;
}

/**
 * 모든 일정을 통일시킬 표준 형식
 */
export interface Schedule {
  userId: number;
  startTime: Date; // Full ISO Date 객체 (UTC 기준)
  endTime: Date;   // Full ISO Date 객체 (UTC 기준)
}

export interface FreeSlot {
  start: Date;
  end: Date;
}

export interface UserProcessedData {
  userId: number;
  freeSlots: { start: Date; end: Date }[];
  preferenceScores: Record<number, number>;
}

//  AI가 반환할 데이터 타입
export interface AiCandidate {
  startTime: string; // ISO 8601
  endTime: string;   // ISO 8601
  reason: string;    // 추천 이유 (한국어)
}

// 프론트엔드로 반환할 최종 후보 데이터 타입
export interface SavedCandidate {
  candidateId: number;
  startTime: Date | string; // ISO string or Date object
  endTime: Date | string;   // ISO string or Date object
  dayOfWeek: number;
  reason: string;
}

// export interface SaveDataParams {
//   groupId: number;
//   creatorId: number;
//   title: string;
//   memo: string | null;
//   candidates: AiCandidate[]; // AI 서비스에서 정의한 타입 (reason 포함)
// }

export interface SaveDataParams {
  groupId: number;
  creatorId: number;
  title: string;
  memo: string | null;
  candidates: TimeSlotRecommendation[];
}

export interface TimeSlotRecommendation {
  startTime: Date;
  endTime: Date;
  score: number;
  unavailableUsers: number[];
  reason: string;
}

// --- 타입 정의 (응답용) ---
export interface AppointmentDetailResponse {
  appointment: {
    title: string;
    memo: string | null;
    creatorId: number;
    creatorName: string;
  };
  candidates: {
    id: number;
    startTime: Date; // 또는 string (ISO)
    endTime: Date;   // 또는 string (ISO)
    dayOfWeek: number;
  }[];
}

// 서비스 반환 타입
export interface DeleteResult {
  success: boolean;
  error?: 'NOT_FOUND' | 'FORBIDDEN' | 'DB_ERROR';
}

export interface ConfirmResult {
  success: boolean;
  error?: 'NOT_FOUND' | 'FORBIDDEN' | 'DB_ERROR';
  scheduleId?: string;
}