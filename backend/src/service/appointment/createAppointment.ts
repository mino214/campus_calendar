import { pool } from "../../config/db";

// [중요] 이전 단계에서 작성한 일정 조회 함수를 import 합니다.
import { fetchAllSchedulesForUsers, Schedule } from './fetchAllSchedulesForUsers';

interface Appointment {
  title: string
  memo: string | null
  preferStartTime: string // 'hh:mi'
  preferEndTime: string
  activityTime: number
  startSearchDate: string // 'yyyy-mm-dd'
  endSearchDate: string 
}

export const createAppointment = async (
  groupId: number, 
  userId: number, // 이 API를 호출한 유저(creator)의 ID
  appointment: Appointment, 
  members: number[], // 약속에 참여할 다른 멤버 ID 배열
  prompt: string
) => {
  
  const { 
    title, memo, preferStartTime, preferEndTime, 
    activityTime, startSearchDate, endSearchDate
  } = appointment;

  // 1. [적용] '나(userId)'를 포함한 전체 참여자 ID 리스트 생성
  // Set을 사용해 중복(ex: members에 내 ID가 이미 포함된 경우)을 제거합니다.
  const allUserIds: number[] = [...new Set([...members, userId])];

  // 2. [적용] 날짜 문자열을 Date 객체로 변환
  // fetchAllSchedulesForUsers 함수는 Date 객체를 인자로 받습니다.
  const searchStart = new Date(startSearchDate);
  const searchEnd = new Date(endSearchDate);
  
  // (참고) searchEnd는 'yyyy-mm-dd'의 00:00:00 시점을 가리키므로,
  // 그날 전체(23:59:59)를 포함하려면 하루를 더해야 할 수 있습니다.
  // 여기서는 일단 받은 그대로 사용합니다.
  
  // 3. [핵심] fetchAllSchedulesForUsers 함수 호출
  // 모든 유저의, 탐색 범위 내의, 모든 일정을 가져옵니다.
  const allSchedules: Schedule[] = await fetchAllSchedulesForUsers(
    allUserIds,
    searchStart,
    searchEnd
  );

  // 4. [다음 단계] 가져온 일정을 유저 ID별로 분리 (Map 활용)
  // (이후 빈 시간, 선호도 계산을 위해)
  
  // Key: 유저 ID, Value: 해당 유저의 일정 배열
  const schedulesMap = new Map<number, Schedule[]>();

  // a) Map을 모든 참여 유저 ID로 초기화 
  allUserIds.forEach(id => schedulesMap.set(id, []));

  // b) allSchedules를 순회하며 Map에 일정을 채워넣기
  for (const schedule of allSchedules) {
    if (schedulesMap.has(schedule.userId)) {
      schedulesMap.get(schedule.userId)!.push(schedule);
    }
  }

  // 5. [다음 단계] 유저별 빈 시간 및 선호도 계산 로직
  // 예시:
  /*
  const allUsersData = [];
  for (const [userIdString, userSchedules] of schedulesMap.entries()) {
    
    // (1) 빈 시간 계산
    const freeSlots = calculateFreeSlots(
      userSchedules, // 이미 정렬되어 있음 (fetchAllSchedulesForUsers에서)
      searchStart,
      searchEnd,
      preferStartTime,
      preferEndTime
    );

    // (2) 선호도 계산 (탐색 범위 데이터 재활용)
    const preferenceScores = calculatePreferenceScores(userSchedules);

    allUsersData.push({
      userId: userIdString,
      freeSlots,
      preferenceScores
    });
  }
  */

  // 6. [다음 단계] AI API 호출...
  // ...
  

  // TODO: 실제 약속 후보 반환
  return { message: "Schedules fetched successfully" }; 
};