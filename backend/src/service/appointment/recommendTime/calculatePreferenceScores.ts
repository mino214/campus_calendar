import { Schedule } from "../../../type/appointmentTypes";

export const calculatePreferenceScores = (userSchedules: Schedule[]): Record<number, number> => {
  // 0~23시의 점수를 저장할 객체 초기화
  const scores: Record<number, number> = {};

  for (const schedule of userSchedules) {
    // 일정의 시작 시간과 종료 시간 (UTC 기준)
    // 주의: 서버가 한국 시간(KST) 기준이 아니라면 UTC 시간을 기준으로 계산됩니다.
    // 정확한 '시간대(13시)'를 얻으려면 타임존 오프셋 고려가 필요할 수 있으나,
    // 여기서는 DB에 저장된 시간(Date객체)의 시간값(Hours)을 그대로 사용합니다.
    
    let current = new Date(schedule.startTime);
    const end = new Date(schedule.endTime);

    // 일정이 끝나는 시간 전까지 1시간 단위로 루프
    // 예: 13:00 ~ 15:30 일정이면 -> 13시, 14시, 15시 카운트
    while (current < end) {
      const hour = current.getUTCHours(); // UTC 기준 시간 (0~23)
      
      // 점수 증가 (기존 점수 없으면 0)
      scores[hour] = (scores[hour] || 0) + 1;

      // 1시간 추가
      current.setHours(current.getHours() + 1);
    }
  }

  return scores;
};