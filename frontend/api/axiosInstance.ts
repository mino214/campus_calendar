// axios 라이브러리 임포트 
// HTTP 요청을 쉽게 만들기 위해 사용
// axios 공식 문서: https://axios-http.com/
// axios.create()로 공통 설정된 인스턴스 생성 가능
// axios.interceptors로 요청/응답 가로채기 가능
// axios.get/post/put/delete 등 메서드로 HTTP 요청 수행 가능
// axios.all()로 여러 요청 병렬 처리 가능
// axios.CancelToken으로 요청 취소 가능
// axios.defaults로 전역 설정 가능
// axios.isAxiosError()로 에러 타입 체크 가능

import axios from 'axios';

// 데이터를 로컬 디바이스에 저장하기 위한 라이브러리
import AsyncStorage from "@react-native-async-storage/async-storage";

 // 환경별 API 주소 설정
import { API_BASE_URL } from '../config/env';

// 공통 axios instance 생성
const instance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 5000,
});

// 요청 인터셉터 → 매 요청마다 Access Token 자동 추가
instance.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('accessToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// 응답 인터셉터 → 공통 에러 처리
instance.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API 오류:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// 토큰 만료 시 재발급 로직 (예시)
instance.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      console.warn("토큰 만료됨, 재발급 시도 필요");
      // TODO: refresh token 재요청 로직 추가
    }
    return Promise.reject(error);
  }
);

export default instance;