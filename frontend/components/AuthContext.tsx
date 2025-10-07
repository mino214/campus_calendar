import React, { createContext, useState, useContext, ReactNode } from 'react';

// Context에 담길 값들의 타입 정의
interface AuthContextType {
  isLoggedIn: boolean;
  login: () => void;
  logout: () => void;
}

// Context 생성. 초기값은 undefined로 설정하고 타입만 지정
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Context를 앱에 제공(Provide)할 컴포넌트
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // 이 함수들을 호출하여 상태를 변경
  const login = () => setIsLoggedIn(true);
  const logout = () => setIsLoggedIn(false);

  const value = { isLoggedIn, login, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// 다른 컴포넌트에서 Context를 쉽게 사용하기 위한 커스텀 훅
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};