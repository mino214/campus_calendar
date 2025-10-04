// src/types/express/index.d.ts

// Express의 기존 Request 타입을 확장하기 위해 declare namespace를 사용합니다.
declare namespace Express {
  export interface Request {
    // 여기에 우리가 추가하고 싶은 프로퍼티를 정의합니다.
    // '?'를 붙여서 이 프로퍼티가 선택적(optional)임을 명시합니다.
    // (인증 미들웨어를 거치지 않는 요청에는 userId가 없을 수도 있으므로)
    user_id?: string; 
  }
}