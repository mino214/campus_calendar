import { useEffect, useState, useContext, createContext, ReactNode } from 'react';
import { StatusBar } from 'expo-status-bar';
//frontend 디자인을 위한 react-native import.
import { StyleSheet, Text, View, ActivityIndicator } from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { useAuth } from './AuthContext';
import apiClient from './apiClient';

import LoginScreen from './main/LoginScreen';
import MainContainer from './main/MainContainer';


/**
 * AsyncStorage의 토큰으로 사용자 인증 상태를 확인하는 함수
 * @returns {Promise<{isValid: boolean, nickname: string | null}>}
 */
export const checkAuthStatus = async () => {
  try {
    // 1. AsyncStorage에서 액세스 토큰을 가져옵니다.
    // 'accessToken' 키는 서버와 약속한 이름으로 맞춰주세요.
    const accessToken = await AsyncStorage.getItem('loginToken');

    // 토큰이 없으면 로그인되지 않은 상태입니다.
    if (!accessToken) {
      console.log('No access token found in storage.');
      return { isValid: false, nickname: null };
    }

    // 2. 토큰을 헤더에 담아 서버에 유효성 검증을 요청합니다.
    const response = await apiClient.get('/auth/check', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    // 3. 성공 시, 서버로부터 받은 데이터를 그대로 반환합니다.
    // (서버 응답: { isValid: true, nickname: '...' })
    return response.data;

  } catch (error) {
    // 4. 에러 발생 시 (네트워크, 만료된 토큰 등) 처리
    if (axios.isAxiosError(error) && error.response) {
      // console.error('Auth check failed:', error.response.data.message);
    } else {
      // console.error('An unexpected error occurred:', error);
    }
    
    // 에러가 발생하면 유효하지 않은 상태로 간주합니다.
    return { isValid: false, nickname: null };
  }
};

//페이지 추가는 이곳에.
//페이지 이동을 위한 것.
// const Stack = createNativeStackNavigator();
//앱 시작 부분
export default function AppNavigator() {
  const [nickname, setNickname] = useState(null); // 유저 정보

  const {isLoggedIn, login } = useAuth(); // ✨ 전역 상태 가져오기
  const [isLoading, setIsLoading] = useState(true);

  // 최초 앱 실행 시 토큰 확인
  useEffect(() => {
    const initializeApp = async () => {
      const { isValid, nickname } = await checkAuthStatus();
      if (isValid) {
        login(); // 토큰이 유효하면 전역 상태를 login으로 변경
        setNickname(nickname);
      }
      setIsLoading(false);
    };
    initializeApp();
  }, []);

  
  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return isLoggedIn ? <MainContainer /> : <LoginScreen />;
}