import { GoogleGenerativeAI, SchemaType, Schema } from "@google/generative-ai";
import 'dotenv/config';

import { AiCandidate } from "../../../type/appointmentTypes";

// 1. Gemini 클라이언트 설정
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

/**
 * Gemini에게 스케줄 데이터를 보내고 최적의 약속 시간 후보를 추천받습니다.
 */
export const callAiScheduler = async (
  usersData: any[], 
  appointmentRequest: any
): Promise<AiCandidate[]> => {
  
  const { 
    activityTime, 
    preferStartTime, 
    preferEndTime, 
    prompt: userPrompt 
  } = appointmentRequest;

  // 3. [수정됨] 응답 스키마 정의 (타입 명시로 오류 해결)
  const schema: Schema = {
    description: "추천된 약속 시간대 목록 (최대 5개)",
    type: SchemaType.ARRAY,
    items: {
      type: SchemaType.OBJECT,
      properties: {
        startTime: { type: SchemaType.STRING, description: "시작 시간 (ISO 8601 UTC)" },
        endTime: { type: SchemaType.STRING, description: "종료 시간 (ISO 8601 UTC)" },
        reason: { type: SchemaType.STRING, description: "이 시간대가 선정된 이유 (한국어)" },
      },
      required: ["startTime", "endTime", "reason"],
    },
  };

  // 4. 모델 설정 (gemini-1.5-flash)
  const model = genAI.getGenerativeModel({
    model: "gemini-1.5-flash",
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: schema,
      temperature: 0.3, 
    },
  });

  // 5. 한국어 시스템 프롬프트 구성
  const systemPrompt = `
    당신은 최고의 일정 조율 AI 비서입니다.
    제공된 유저들의 '빈 시간(free_slots)'과 '선호도 점수(preference_scores)'를 분석하여,
    모두가 참석 가능한 최적의 회의 시간 후보를 최대 5개 추천해 주세요.

    [입력 데이터]
    1. 총 활동 시간(activityTime): ${activityTime}분
    2. 선호 시작 시간(preferStartTime): ${preferStartTime}
    3. 선호 종료 시간(preferEndTime): ${preferEndTime}
    4. 유저별 데이터: ${JSON.stringify(usersData)}
    5. 사용자 추가 요청사항: "${userPrompt}"

    [추천 로직 및 우선순위]
    1. **필수 조건 (교집합):** 추천하는 시간대는 *모든* 유저의 'free_slots'에 포함되어야 하며, 길이가 ${activityTime}시간이어야 합니다.
    2. **최우선 순위 (시간 범위):** 요청된 ${preferStartTime} ~ ${preferEndTime} 사이의 시간대를 가장 우선적으로 추천하세요. 이 시간대를 벗어나는 추천은 감점 요인입니다.
    3. **차순위 (선호도 점수):** 유저들의 'preference_scores'가 높은 시간대를 우선하세요.
    4. **사용자 요청:** '사용자 추가 요청사항'에 특정 요일이나 시간대 언급이 있다면 적극 반영하세요.

    [출력 요구사항]
    1. 시간 포맷은 반드시 UTC 기준 ISO 8601 문자열이어야 합니다. (예: 2025-02-05T14:00:00.000Z)
    2. 'reason' 필드에는 왜 이 시간이 좋은지 한국어로 짧고 명확하게 적어주세요. 
      (예: "모든 멤버가 빈 시간이며, 요청하신 14시~16시 사이입니다.")
    3. JSON 배열 형태로만 응답하세요.
  `;

  try {
    // console.log("Gemini API 호출 중... (Prompt 언어: 한국어)");
    
    const result = await model.generateContent(systemPrompt);
    const responseText = result.response.text();
    
    // Gemini가 생성한 JSON 파싱
    const candidates: AiCandidate[] = JSON.parse(responseText);
    
    return candidates;

  } catch (error) {
    console.error("Gemini API Error:", error);
    // 실패 시 빈 배열 반환
    return [];
  }
};