import { 
  addMinutes, 
  eachDayOfInterval, 
  format, 
  getHours, 
  getMinutes, 
  isSameDay, 
  parse, 
  setHours, 
  setMinutes,
  differenceInMinutes 
} from 'date-fns';

// --- 1. 인터페이스 정의 (이전과 동일) ---

export interface Schedule {
  userId: number;
  startTime: Date;
  endTime: Date;
}

export interface UserTimePreference {
  userId: number;
  hourPreferences: Record<number, number>; // { 14: 2, 15: 4 }
}

export interface RecommendRequest {
  participantIds: number[];
  searchStartDate: string; // "YYYY-MM-DD"
  searchEndDate: string;   // "YYYY-MM-DD"
  durationMinutes: number; // 총 활동 시간
  
  preferredTimeStart: string; // "HH:mm"
  preferredTimeEnd: string;   // "HH:mm"
  
  schedules: Schedule[]; 
  userPreferences: UserTimePreference[]; 
}

export interface TimeSlotRecommendation {
  startTime: Date;
  endTime: Date;
  score: number;
  unavailableUsers: number[];
  reason: string;
}

// --- 2. 점수 가중치 설정 (업데이트됨) ---
const WEIGHTS = {
  BUSY_PENALTY: -10000,   // 일정이 존재해서 절대 불가
  
  // 주최자 선호 시간 근접성
  TARGET_INSIDE: 100, // 입력받은 선호시간에 속함
  TARGET_NEAR_1: 30, // 선호시간에 1시간 이내 근접
  TARGET_NEAR_2: 10, // 선호시간에 2시간 이내 근접
  
  // 시간대 페널티
  EDGE_TIME_PENALTY: -30, // 08~10, 20~22
  MEAL_TIME_PENALTY: -15, // [New] 식사 시간 (약간 감점)
  
  // 상황 페널티
  FATIGUE_PENALTY: -20,   // [New] 직전 일정과 30분 이내 (빡빡함)

  // 각 유저들의 시간대 선호도
  USER_TIME_PREFERENCE: 3
};

// --- 3. 헬퍼 함수 ---

const getMinutesFromTimeStr = (timeStr: string): number => {
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
};

const calculateProximityScore = (
  slotTime: Date, 
  slotEnd: Date, 
  prefStartStr: string, 
  prefEndStr: string
): number => {
  const slotStartMins = getHours(slotTime) * 60 + getMinutes(slotTime);
  const slotEndMins = getHours(slotEnd) * 60 + getMinutes(slotEnd);
  const prefStartMins = getMinutesFromTimeStr(prefStartStr);
  const prefEndMins = getMinutesFromTimeStr(prefEndStr);

  if (Math.max(slotStartMins, prefStartMins) < Math.min(slotEndMins, prefEndMins)) {
    return WEIGHTS.TARGET_INSIDE;
  }

  let distance = 0;
  if (slotEndMins <= prefStartMins) distance = prefStartMins - slotEndMins;
  else if (slotStartMins >= prefEndMins) distance = slotStartMins - prefEndMins;

  if (distance <= 60) return WEIGHTS.TARGET_NEAR_1;
  if (distance <= 120) return WEIGHTS.TARGET_NEAR_2;
  return 0;
};

// --- 4. 메인 서비스 로직 ---

export const recommendMeetingTime = (req: RecommendRequest): TimeSlotRecommendation[] => {
  const { 
    participantIds, 
    searchStartDate, 
    searchEndDate, 
    durationMinutes, 
    preferredTimeStart, 
    preferredTimeEnd, 
    schedules,
    userPreferences 
  } = req;

  const start = parse(searchStartDate, 'yyyy-MM-dd', new Date());
  const end = parse(searchEndDate, 'yyyy-MM-dd', new Date());
  const endDateTime = setMinutes(setHours(end, 22), 0);

  // 슬롯 생성 (08:00 ~ 22:00)
  const timeSlots: Date[] = [];
  let current = new Date(start);
  current = setMinutes(setHours(current, 8), 0);

  while (current <= endDateTime) {
    const h = getHours(current);
    if (h >= 8 && h < 22) {
      timeSlots.push(new Date(current));
    }
    const nextStep = addMinutes(current, 30);
    if (!isSameDay(current, nextStep)) {
        current = setMinutes(setHours(nextStep, 8), 0);
    } else {
        current = nextStep;
    }
  }

  // 슬롯별 점수 계산
  const scoredSlots = timeSlots.map(slotTime => {
    let score = 0;
    const busyUsers: number[] = [];
    const slotEnd = addMinutes(slotTime, 30);
    const currentHour = getHours(slotTime);

    // 1. 유저 상태 체크
    participantIds.forEach(userId => {
      const userSchedules = schedules.filter(s => s.userId === userId);
      
      // A. Busy 체크
      const isBusy = userSchedules.some(s => 
        s.startTime < slotEnd && s.endTime > slotTime
      );

      // B. [New] 여유 시간 체크 (직전 일정과의 간격 <= 30분)
      // (현재 슬롯 시작 시간 - 내 일정 끝나는 시간)이 0 이상 30 이하인 일정이 있는지 확인
      const isTight = userSchedules.some(s => {
        const gap = differenceInMinutes(slotTime, s.endTime);
        return gap >= 0 && gap <= 30;
      });

      if (isBusy) {
        score += WEIGHTS.BUSY_PENALTY;
        busyUsers.push(userId);
      } else {
        // Busy가 아닐 때만 선호도 및 피로도 반영
        
        // (1) 유저별 선호도 점수 반영 (파라미터)
        const prefObj = userPreferences.find(p => p.userId === userId);
        if (prefObj && prefObj.hourPreferences[currentHour] !== undefined) {
          score += WEIGHTS.USER_TIME_PREFERENCE * prefObj.hourPreferences[currentHour];
        }

        // (2) [New] 여유 시간 부족 감점
        if (isTight) {
          score += WEIGHTS.FATIGUE_PENALTY;
        }
      }
    });

    // 2. 주최자 선호 시간 근접성
    score += calculateProximityScore(slotTime, slotEnd, preferredTimeStart, preferredTimeEnd);

    // 3. 시간대 페널티
    // (1) 가장자리 시간 (08~10, 20~22)
    if ((currentHour >= 8 && currentHour < 10) || (currentHour >= 20 && currentHour < 22)) {
      score += WEIGHTS.EDGE_TIME_PENALTY;
    }

    // (2) [New] 식사 시간 감점 (12~13, 17~18)
    if (currentHour === 12 || currentHour === 17) {
      score += WEIGHTS.MEAL_TIME_PENALTY;
    }

    return { time: slotTime, score, busyUsers };
  });

  // 활동 시간(Duration) 블록 합산
  const slotsNeeded = Math.ceil(durationMinutes / 30);
  const finalCandidates: TimeSlotRecommendation[] = [];

  for (let i = 0; i <= scoredSlots.length - slotsNeeded; i++) {
    const chunk = scoredSlots.slice(i, i + slotsNeeded);
    
    // 날짜 끊김 체크 및 밤샘 체크
    const first = chunk[0];
    const last = chunk[chunk.length - 1];
    const diffMins = differenceInMinutes(addMinutes(last.time, 30), first.time);
    if (diffMins > durationMinutes) continue;

    let totalScore = 0;
    const allBusyUsers = new Set<number>();
    
    chunk.forEach(s => {
      totalScore += s.score;
      s.busyUsers.forEach(u => allBusyUsers.add(u));
    });

    // 멘트 생성
    const busyList = Array.from(allBusyUsers);
    let reasonText = "";

    if (busyList.length === 0) {
      reasonText = "✅ 멤버 전원 참여 가능";
      
      const proxScore = calculateProximityScore(first.time, addMinutes(last.time, 30), preferredTimeStart, preferredTimeEnd);
      if (proxScore >= WEIGHTS.TARGET_INSIDE) reasonText += " (선호 시간대🎯)";
      else if (proxScore >= WEIGHTS.TARGET_NEAR_1) reasonText += " (선호 시간대와 인접)";
      
      // 식사 시간 포함 여부 경고
      const hasMealTime = chunk.some(s => {
        const h = getHours(s.time);
        return h === 12 || h === 17;
      });
      if (hasMealTime) reasonText += " (식사 시간 포함 🍚)";

    } else {
      reasonText = `⚠️ ${busyList.length}명 불가 (${busyList.join(', ')}님)`;
      if (busyList.length === 1) reasonText = `💡 ${busyList[0]}님만 조정하면 가능해요`;
    }

    // 가장자리 경고
    if (getHours(first.time) < 10) reasonText += " (이른 아침)";
    if (getHours(last.time) >= 20) reasonText += " (늦은 저녁)";

    finalCandidates.push({
      startTime: first.time,
      endTime: addMinutes(last.time, 30),
      score: totalScore,
      unavailableUsers: busyList,
      reason: reasonText
    });
  }

  // 정렬 후 반환
  return finalCandidates.sort((a, b) => b.score - a.score).slice(0, 5);
};