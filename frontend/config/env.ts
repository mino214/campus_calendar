// 개발/운영 환경에 따라 API 주소를 다르게 설정
export const API_BASE_URL =
  process.env.NODE_ENV === 'production'
    ? 'https://e1758350-beda-4978-9397-4a9651e415eb.mock.pstmn.io' // 실제 서버 주소
    : 'https://e1758350-beda-4978-9397-4a9651e415eb.mock.pstmn.io'; // 로컬 백엔드 서버 주소


    // 지금 서버가 없어서 postman mock server 주소로 임시 설정