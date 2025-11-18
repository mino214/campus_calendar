import { FreeSlot, Schedule } from "../../../type/appointmentTypes";

/**
 * 특정 유저의 일정 배열을 받아, 탐색 기간 내의 빈 시간대(FreeSlot) 목록을 반환합니다.
 */
export const calculateFreeSlots = (
  userSchedules: Schedule[], // 이미 시간순 정렬된 상태여야 함
  searchStart: Date,
  searchEnd: Date
): FreeSlot[] => {
  const freeSlots: FreeSlot[] = [];
  
  // 빈시간계산 08:00 ~ 22:00 내의 범위로 설정
  const startBoundTime = '08:00'; 
  const endBoundTime = '22:00';
  
  // 1. 'hh:mi' 문자열 파싱
  const [startHour, startMin] = startBoundTime.split(':').map(Number);
  const [endHour, endMin] = endBoundTime.split(':').map(Number);

  // 2. 탐색 기간 동안 하루씩 반복 (Day Iterator)
  // 타임존 이슈 방지를 위해 날짜 계산은 UTC 기준으로 하거나, 로직을 일관성 있게 유지해야 함
  // 여기서는 searchStart를 복사하여 하루씩 증가시킴
  let currentDate = new Date(searchStart);
  // 날짜 비교를 위해 시간 초기화
  currentDate.setHours(0, 0, 0, 0); 

  // searchEnd의 날짜까지 반복
  while (currentDate.getTime() <= searchEnd.getTime()) {
    
    // 3. 그날의 '유효 활동 시간' 범위 설정 (UTC 기준)
    // 예: 2월 5일 08:00 ~ 2월 5일 22:00
    const dayBoundStart = new Date(Date.UTC(
      currentDate.getUTCFullYear(),
      currentDate.getUTCMonth(),
      currentDate.getUTCDate(),
      startHour,
      startMin
    ));

    const dayBoundEnd = new Date(Date.UTC(
      currentDate.getUTCFullYear(),
      currentDate.getUTCMonth(),
      currentDate.getUTCDate(),
      endHour,
      endMin
    ));

    // 4. 그날에 해당하는 일정만 필터링
    // (일정의 시작이나 끝이 오늘 활동 시간 내에 걸치는 것들)
    const todaySchedules = userSchedules.filter(s => 
      s.endTime > dayBoundStart && s.startTime < dayBoundEnd
    );

    // 5. [핵심 알고리즘] 커서 이동
    let currentCursor = dayBoundStart;

    for (const schedule of todaySchedules) {
      // A. 빈 공간 확인
      // 일정 시작 시간이 커서보다 뒤에 있다면, 그 사이가 빈 시간임
      if (schedule.startTime > currentCursor) {
        // 빈 시간의 끝은 '일정 시작'과 '오늘 활동 종료' 중 빠른 것
        const slotEnd = new Date(Math.min(schedule.startTime.getTime(), dayBoundEnd.getTime()));
        
        // 유효한 슬롯인 경우(시작 < 끝) 추가
        if (slotEnd > currentCursor) {
          freeSlots.push({ start: currentCursor, end: slotEnd });
        }
      }

      // B. 커서 업데이트
      // 커서를 '현재 커서'와 '일정 종료 시간' 중 더 늦은 곳으로 이동
      // (겹치는 일정이 있을 수 있으므로 max 사용)
      const nextCursor = new Date(Math.max(currentCursor.getTime(), schedule.endTime.getTime()));
      
      // 커서가 하루 활동 종료 시간을 넘어가면 멈춤
      currentCursor = new Date(Math.min(nextCursor.getTime(), dayBoundEnd.getTime()));
    }

    // 6. 마지막 일정 이후 ~ 활동 종료 시간까지 남은 공간 확인
    if (currentCursor < dayBoundEnd) {
      freeSlots.push({ start: currentCursor, end: dayBoundEnd });
    }

    // 다음 날로 이동 (+1일)
    currentDate = new Date(currentDate.getTime() + (1000 * 60 * 60 * 24));
  }

  return freeSlots;
};