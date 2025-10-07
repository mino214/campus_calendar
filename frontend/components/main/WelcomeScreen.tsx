//로그인화면
import { useEffect } from "react";
import {
  Dimensions,
  Image,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { makeRedirectUri } from 'expo-auth-session';

WebBrowser.maybeCompleteAuthSession();

const BACKEND_URL = 'http://172.30.1.45:3000'; // 백엔드 서버 주소

const LogoImage = require("../../assets/images/main-icon.png"); // 메인 일러스트
const kakaoIcon = require("../../assets/images/kakao.png"); // Kakao 아이콘
const googleIcon = require("../../assets/images/google.png"); // google 아이콘

const { width: SCREEN_W } = Dimensions.get("window"); //현재 기기 화면의 가로(너비)를 가져온다.
//Dimensions.get("window") -> {width, height, scale, fontScale}을 반환.
//이 중 width 만 꺼내서 SCREEN_W 라는 변수에 저장.
const scale = (n: number) => (SCREEN_W / 393) * n;

export default function WelcomeScreen({ navigation }: any) {
  
  // 구글로그인
const [request, response, promptAsync] = Google.useAuthRequest({
    androidClientId: '288613901827-07fd07ou8t97mgtnup4vojnh6qfd4d3p.apps.googleusercontent.com',  
    iosClientId: '288613901827-6bru4i7jvs0eotgohb210marhiaemul8.apps.googleusercontent.com',
    extraParams: {
      access_type: 'offline',
      // 테스트 시 매번 동의 화면을 보려면 아래 옵션을 추가하세요.
      // 사용자가 이미 동의한 후에도 갱신 토큰을 다시 받으려면 필요합니다.
      prompt: 'consent', 
    }
  });

useEffect(() => {
    if (response?.type === 'success') {
      // const { code } = response.params;
      // 1. 구글로부터 성공적으로 인가 코드를 받으면
      // 2. 백엔드로 전송
      // sendCodeToBackend(code);
      const { authentication } = response;
      if (authentication?.idToken) {
        sendCodeToBackend(authentication.idToken);  // ID Token 직접 전송
      }
    }
  }, [response]);

  const sendCodeToBackend = async (idToken : any) => {
  try {
    // const response = await axios.get(`${BACKEND_URL}/auth/google/callback`, {
    //   params: { code },
    // });

    const response = await axios.post(`${BACKEND_URL}/auth/google/callback`, { idToken });

    console.log('=== 백엔드 응답 ===');
    console.log('전체 응답:', response.data);
    console.log('token 값:', response.data.token);
    console.log('token 타입:', typeof response.data.token);
    console.log('token이 truthy인가?:', !!response.data.token);

    const { token } = response.data;

    if (token) {
      console.log('로그인 성공! JWT:', token);

      // --- 여기가 핵심 ---
      // 2. 받아온 토큰을 'userToken'이라는 키로 AsyncStorage에 저장합니다.
      await AsyncStorage.setItem('loginToken', token);
      // --------------------

      // 3. (다음 단계) 저장 후에 화면을 전환하는 로직을 호출합니다.
      // 예: onLogin(token);
      navigation.replace('MainPage');
    } else {
      console.log('❌ token이 없음');
      console.log('response.data 내용:', JSON.stringify(response.data, null, 2));
    }

  } catch (error) {
    console.error('백엔드 통신 에러:', error);
  }
};
  //  ㅡㅡㅡ
  // console.log('실제 redirect URI:', makeRedirectUri());

  const handleKakaoLogin = () => {
    //카카오 로그인 로직
    navigation.replace("MainPage");
  };
  const handleGoogleLogin = () => {
    //구글 로그인 로직
    navigation.replace("MainPage");
  };
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.container}>
        {/* 상단 상태 영역 */}

        {/* 메인 일러스트 */}
        <Image
          source={LogoImage}
          style={styles.hero}
          resizeMode="cover"
          accessible
          accessibilityLabel="Campus Calendar illustration"
        />

        {/* 카피 문구 */}
        <View style={styles.copyWrap}>
          <Text style={styles.copy}>
            여러분의 시간을 맞추는{"\n"}
            가장 쉬운 방법{"\n"}
            <Text style={styles.brand}>Campus Calendar.</Text>
          </Text>
        </View>

        {/* 구분선 */}
        <View style={styles.divider} />

        {/* 카카오 버튼 */}
        <View style={styles.btnWrap}>
          <TouchableOpacity
            onPress={handleKakaoLogin}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel="카카오로 로그인하기"
            style={[styles.btnBase, styles.kakaoBtn]}
          >
            <Image
              source={kakaoIcon}
              style={styles.kakaoIcon}
              resizeMode="cover"
              accessibilityIgnoresInvertColors
            />
            <Text style={styles.kakaoText}>Kakao로 계속하기</Text>
          </TouchableOpacity>
        </View>

        {/* 구글 버튼 */}
        <View style={[styles.btnWrap, { marginTop: scale(15) }]}>
          <TouchableOpacity
            // onPress={handleGoogleLogin}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel="구글로 로그인하기"
            style={[styles.btnBase, styles.googleBtn]} 
            disabled={!request}
            onPress={() => {
              promptAsync(); // 3. 이 함수가 구글 로그인 창을 띄움
            }}
          >
            <Image
              source={googleIcon}
              style={styles.googleIcon}
              resizeMode="contain"
              accessibilityIgnoresInvertColors
            />
            <Text style={styles.googleText}>Google로 계속하기</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

// CSS
const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    alignItems: "center",

    // 안드로이드 상태봐 보정
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 0,
    minWidth: 393,

    // 원본 디자인 높이: 852 (세로 크기는 디바이스에 따라 달라지므로 minHeight로만 참고)
    minHeight: 852,

  },
  header: {
    width: "100%",
    paddingTop: scale(10),
    paddingHorizontal: scale(16),
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  clock: {
    fontSize: 17,
    lineHeight: 22,
    color: "#1D1D1F",
    fontWeight: Platform.OS === "ios" ? "600" : "700",
  },
  levels: {
    width: scale(100),
    height: 22,
  },
  hero: {
    width: scale(360),
    height: scale(360),
    marginTop: scale(40),
    borderRadius: 8,
  },
  copyWrap: {
    marginTop: scale(16),
    paddingHorizontal: scale(24),
    opacity: 0.8,
  },
  copy: {
    fontSize: 24,
    lineHeight: 32,
    textAlign: "center",
    color: "#000000",
  },
  brand: {
    paddingVertical: 10,
    lineHeight: 50, // 이거 80으로 주면 왠진 모르겠지만 아이폰 화면에서 아이콘이 글자 가림
    fontSize: 35,
    fontWeight: "700",
  },
  divider: {
    width: scale(299),
    height: StyleSheet.hairlineWidth,
    backgroundColor: "#00000033",
    marginTop: scale(20),
  },
  btnWrap: {
    marginTop: scale(16),
  },
  btnBase: {
    width: scale(224), // 원본 56 * 4
    height: scale(43),
    borderRadius: 34,
    borderWidth: 1,
    borderColor: "#0000002b",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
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
    width: 34,
    height: 34,
    marginRight: 8,
  },
  googleIcon: {
    width: 26,
    height: 29,
    marginRight: 8,
  },
  kakaoText: {
    fontSize: 13,
    color: "#141313",
  },
  googleText: {
    fontSize: 13,
    color: "#000000",
  },
});