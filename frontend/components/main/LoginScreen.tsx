// LoginScreen.tsx (로그인화면)
import { useEffect, useState } from "react";
import React from "react";
import {
  useWindowDimensions,
  Image,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Google from "expo-auth-session/providers/google";
import * as WebBrowser from "expo-web-browser";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAuth } from "../AuthContext";
import { makeRedirectUri } from "expo-auth-session";

import apiClient from "../apiClient";

WebBrowser.maybeCompleteAuthSession();

const LogoImage = require("../../assets/images/main-icon.png"); // 메인 일러스트
const kakaoIcon = require("../../assets/images/kakao.png"); // Kakao 아이콘
const googleIcon = require("../../assets/images/google.png"); // google 아이콘

export default function WelcomeScreen({ navigation }: any) {
  const { width: SCREEN_W, height: SCREEN_H } = useWindowDimensions();
  const scale = (n: number) => (SCREEN_W / 393) * n;

  const { isLoggedIn, login } = useAuth(); // 전역 상태 (여기서 login()을 사용)
  const [isLoading, setIsLoading] = useState(false);

  // 구글로그인 설정 (기존 그대로)
  const [request, response, promptAsync] = Google.useAuthRequest({
    androidClientId:
      "288613901827-07fd07ou8t97mgtnup4vojnh6qfd4d3p.apps.googleusercontent.com",
    iosClientId:
      "288613901827-6bru4i7jvs0eotgohb210marhiaemul8.apps.googleusercontent.com",
    extraParams: {
      access_type: "offline",
      prompt: "consent",
    },
  });

  useEffect(() => {
    if (response?.type === "success") {
      const { authentication } = response;

      if (authentication?.idToken) {
        setIsLoading(true);
        sendCodeToBackend(authentication.idToken);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [response]);

  const sendCodeToBackend = async (idToken: any) => {
    try {
      const response = await apiClient.post("/auth/google/callback", { idToken });

      console.log("=== 백엔드 응답 ===");
      console.log("전체 응답:", response.data);
      console.log("token 값:", response.data.token);
      console.log("token 타입:", typeof response.data.token);
      console.log("token이 truthy인가?:", !!response.data.token);

      const { token } = response.data;

      if (token) {
        console.log("로그인 성공! JWT:", token);

        // 토큰 저장 (원본 로직 그대로)
        await AsyncStorage.setItem("loginToken", token);

        // 전역 상태 업데이트
        login();
      } else {
        console.log("❌ token이 없음");
        console.log("response.data 내용:", JSON.stringify(response.data, null, 2));
      }
    } catch (error) {
      console.error("백엔드 통신 에러:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // 로딩 상태는 기존처럼 유지
  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  // UI-only: HERO 영역 높이 계산 (반응형)
  const HERO_AREA_HEIGHT = SCREEN_H * 0.6; // 상단 콘텐츠 영역 60%

  // 구글 버튼은 promptAsync 호출 유지 (기존 인증 흐름 유지)
  const handleGoogleLogin = () => {
    if (request) promptAsync();
    else navigation.replace("MainPage");
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <View style={[styles.container, { paddingVertical: scale(5) }]}>
        {/* 상단 콘텐츠 영역 */}
        <View style={[styles.heroArea, { height: HERO_AREA_HEIGHT }]}>
          <Image
            source={LogoImage}
            style={[
              styles.hero,
              { width: SCREEN_W * 0.8, height: SCREEN_W * 0.8, marginBottom: scale(20) },
            ]}
            resizeMode="contain"
            accessible
            accessibilityLabel="Campus Calendar illustration"
          />
          <View style={styles.copyWrap}>
            <Text style={[styles.copy, { fontSize: scale(24), lineHeight: scale(32) }]}>
              여러분의 시간을 맞추는{"\n"}
              가장 쉬운 방법{"\n"}
              <Text style={[styles.brand, { fontSize: scale(35), lineHeight: scale(40) }]}>
                Campus Calendar
              </Text>
            </Text>
          </View>
          <View style={[styles.divider, { width: SCREEN_W * 0.8 }]} />
        </View>

        {/* 하단 버튼 영역 */}
        <View style={[styles.btnContainer]}>
          <TouchableOpacity
            // <- 여기만 변경: navigation.replace -> login()
            onPress={() => {
              // 백엔드/인증 로직을 건드리지 않으면서, 원래 의도대로 즉시 로그인 상태로 전환
              // (원본에서 사용하던 login() 호출을 그대로 사용)
              login();
            }}
            style={[
              styles.btnBase,
              styles.kakaoBtn,
              { width: SCREEN_W * 0.65, height: scale(50) },
            ]}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel="카카오로 로그인하기"
          >
            <Image source={kakaoIcon} style={[styles.kakaoIcon, { width: scale(34), height: scale(34) }]} />
            <Text style={[styles.kakaoText, { fontSize: scale(15) }]}>Kakao로 계속하기</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleGoogleLogin}
            style={[
              styles.btnBase,
              styles.googleBtn,
              { width: SCREEN_W * 0.65, height: scale(50) },
            ]}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel="구글로 로그인하기"
            disabled={!request}
          >
            <Image source={googleIcon} style={[styles.googleIcon, { width: scale(26), height: scale(29) }]} />
            <Text style={[styles.googleText, { fontSize: scale(15) }]}>Google로 계속하기</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#FFFFFF" },
  container: {
    flex: 1,
    justifyContent: "space-between", // 상단과 하단 영역 분리
    alignItems: "center",
    width: "100%",
  },
  heroArea: {
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
  },
  hero: {
    // width/height는 인라인에서 계산해서 넘겨줌 (반응형)
    borderRadius: 8,
  },
  copyWrap: {
    alignItems: "center",
    paddingVertical: 15,
  },
  copy: {
    textAlign: "center",
    color: "#000000",
  },
  brand: {
    fontWeight: "700",
  },
  btnContainer: {
    width: "100%",
    alignItems: "center",
    gap: 15,
    flex: 1,
    justifyContent: "flex-start",
    marginTop: 10,
    paddingBottom: 30,
  },
  btnBase: {
    borderRadius: 34,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8 as unknown as number,
    paddingHorizontal: 12,
  },
  kakaoBtn: {
    backgroundColor: "#FFE926",
  },
  googleBtn: {
    backgroundColor: "#8ad3e936",
  },
  kakaoIcon: {
    // 사이즈는 인라인에서 scale로 조절
  },
  googleIcon: {
    // 사이즈는 인라인에서 scale로 조절
  },
  kakaoText: {
    color: "#141313",
  },
  googleText: {
    color: "#000000",
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: "#00000033",
  },
});
