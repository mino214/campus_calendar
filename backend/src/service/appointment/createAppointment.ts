import { pool } from "../../config/db";

// [중요] 이전 단계에서 작성한 일정 조회 함수를 import 합니다.
import { fetchAllSchedulesForUsers } from './recommendTime/fetchAllSchedulesForUsers';
import { calculateFreeSlots } from './recommendTime/calculateFreeSlots';
import { calculatePreferenceScores } from "./recommendTime/calculatePreferenceScores";
import { callAiScheduler } from "./recommendTime/callAiScheduler";
import { saveAppointmentData } from "./recommendTime/saveAppointmentData";


import { Appointment, Schedule, UserProcessedData, AiCandidate } from "../../type/appointmentTypes";


export const createAppointment = async (
  groupId: number,
  userId: number, // 이 API를 호출한 유저(creator)의 ID
  appointment: Appointment,
  members: number[], // 약속에 참여할 다른 멤버 ID 배열
  //prompt: string // 사용자 추가 요청사항
) => {

  console.log("members raw:", members);

  // members가 [{userId:number}] 형태로 올 수 있으므로 변환
 const normalizeIds = (arr: any[]): number[] =>
    arr.map((v) => {
      if (typeof v === "number") return v;
      if (typeof v === "string") return Number(v);
      if (v && typeof v === "object" && "userId" in v) return Number(v.userId);
      throw new Error("Invalid userId format: " + JSON.stringify(v));
    });

  const {
    title, memo, preferStartTime, preferEndTime,
    activityTime, startSearchDate, endSearchDate
  } = appointment;

  // 1. [적용] '나(userId)'를 포함한 전체 참여자 ID 리스트 생성
  // Set을 사용해 중복(ex: members에 내 ID가 이미 포함된 경우)을 제거합니다.
  //const allUserIds: number[] = [...new Set([...members, userId])];

  const normalizedMembers = normalizeIds(members);

  const allUserIds = [...new Set([...normalizedMembers, userId])];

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
    // DB에서 온 schedule.userId는 보통 string(bigint)이므로 number로 변환
    const sUserId = Number(schedule.userId);

    if (schedulesMap.has(sUserId)) {
      schedulesMap.get(sUserId)!.push(schedule);
    }
  }

  const usersDataForAI: UserProcessedData[] = [];

  for (const [uId, userSchedules] of schedulesMap.entries()) {

    // (A) 빈 시간대 계산
    const freeSlots = calculateFreeSlots(
      userSchedules,
      searchStart,
      searchEnd
    );

    // (B) 선호도 점수 계산
    const preferenceScores = calculatePreferenceScores(userSchedules);

    usersDataForAI.push({
      userId: uId, // number 타입 유지
      freeSlots: freeSlots,
      preferenceScores: preferenceScores
    });
  }

  // 6. [다음 단계] AI API 호출...
  let candidates = [];

  try {
    candidates = await callAiScheduler(usersDataForAI, {
      activityTime,
      preferStartTime,
      preferEndTime,
      //prompt
    });
    // console.log(`Gemini returned ${candidates.length} candidates.`);
  } catch (err) {
    console.error("Failed to get AI recommendations:", err);
    // 실패 시 빈 배열 반환하거나 에러 처리
    return { message: "AI processing failed", candidates: [] };
  }

  // 6. [DB 저장 - 트랜잭션]
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // (수정된 헬퍼 함수 호출) 반환값을 변수에 저장
    // const savedCandidates = await saveAppointmentData(client, {
    //   groupId,
    //   creatorId: userId,
    //   title,
    //   memo,
    //   candidates 
    // });

    await client.query('COMMIT');

    console.log("Appointment and candidates saved successfully.");

    // 7. 프론트엔드 반환 
    return candidates;
    // return savedCandidates; // [ { candidateId, startTime, endTime, dayOfWeek, reason } ]

  } catch (error) {
    await client.query('ROLLBACK');
    console.error("Transaction Failed:", error);
    throw new Error("Failed to save appointment data");
  } finally {
    client.release();
  }
};