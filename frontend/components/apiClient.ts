import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
// import { BASE_URL } from '../config/env'; // ../config/env.ts에서 불러오기 --> 없으면 만들자

// ⚙️ 서버의 기본 URL 주소를 입력합니다.
// 로컬환경에서 서버 테스트시 자기 로컬주소를 적어야함
// cmd창에 ipconfig해서 무선wifi의 ipv4 주소를 적으면됨
// const BASE_URL = '172.30.1.92:3000';
// 이거 api폴더로 옮길거임

// const BASE_URL =  'http://192.168.0.4:3000';
const BASE_URL =  'http://10.195.142.192:3000';

// axios 인스턴스를 생성합니다.
const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 10000, // 요청 타임아웃 10초
  headers: {
    'Content-Type': 'application/json',
  },
});


// ✨ 요청 인터셉터 (요청을 보내기 전에 수행할 작업)
apiClient.interceptors.request.use(
  async (config) => {
    // AsyncStorage에서 액세스 토큰을 가져옵니다.
    const loginToken = await AsyncStorage.getItem('loginToken');

    // 토큰이 있다면, 모든 요청 헤`더에 Authorization 헤더를 추가합니다.
    if (loginToken) {
      config.headers['Authorization'] = `Bearer ${loginToken}`;
    }

    return config;
  },
  (error) => {
    // 요청 에러 처리
    return Promise.reject(error);
  }
);

// 이 클라이언트를 다른 파일에서 사용할 수 있도록 export 합니다.
export default apiClient;