// 개발/운영 환경에 따라 API 주소를 다르게 설정

/*
export const API_BASE_URL =
  process.env.NODE_ENV === 'production'
    ? 'https://c1fee27c-5b93-4a4f-9b3d-7f5d7e58d688.mock.pstmn.io' // 실제 서버 주소
    : 'https://c1fee27c-5b93-4a4f-9b3d-7f5d7e58d688.mock.pstmn.io'; // 로컬 백엔드 서버 주소

*/
    // 지금 서버가 없어서 postman mock server 주소로 임시 설정

// frontend/config/env.ts
export const API_BASE_URL = 'https://e1758350-beda-4978-9397-4a9651e415eb.mock.pstmn.io';

// 앞으로는 apidClient.ts에 직접 넣지 않고 여기서만 건들자
// export const BASE_URL = 'http://192.168.0.4:3000'; // 로컬 서버 주소
export const BASE_URL = 'http://10.195.142.192:3000'; // 핫스팟내꺼