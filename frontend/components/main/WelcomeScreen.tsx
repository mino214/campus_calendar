//로그인화면
import React from "react";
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
import {
SafeAreaView
} from "react-native-safe-area-context";

// 로컬 에셋 (png 권장)
// - svg는 react-native-svg + svgr 설정이 필요합니다.
//   일단 구분선은 View로 대체했고, levels는 숨겨둠(필요하면 PNG로 교체하세요).
const LogoImage = require("../../assets/images/main-icon.png"); // 메인 일러스트
const kakaoIcon = require("../../assets/images/kakao.png"); // Kakao 아이콘
const googleIcon = require("../../assets/images/google.png"); // google 아이콘
// const levels = require("../assets/levels.png"); // ← svg를 png로 변환해 넣으면 사용 가능

const { width: SCREEN_W } = Dimensions.get("window"); //현재 기기 화면의 가로(너비)를 가져온다.
//Dimensions.get("window") -> {width, height, scale, fontScale}을 반환.
//이 중 width 만 꺼내서 SCREEN_W 라는 변수에 저장.
const scale = (n: number) => (SCREEN_W / 393) * n;

export default function WelcomeScreen({navigation}: any) {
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
            onPress={handleGoogleLogin}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel="구글로 로그인하기"
            style={[styles.btnBase, styles.googleBtn]}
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
    minWidth: 393,
    // 원본 디자인 높이: 852 (세로 크기는 디바이스에 따라 달라지므로 minHeight로만 참고)
    minHeight: 852,
    alignItems: "center",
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
    fontSize: 24, // web의 text-4xl 대비 모바일 가독성 조정
    lineHeight: 32,
    textAlign: "center",
    color: "#000000",
    // 커스텀 폰트 쓰고 싶다면 expo-font로 등록 후 아래 fontFamily 지정
    // fontFamily: "ZenAntique-Regular",
  },
  brand: {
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
    gap: 8 as unknown as number, // RN에는 gap 지원이 제한적이라 margin으로 보정함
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
    // fontFamily: "ZenAntiqueSoft-Regular",
  },
  googleText: {
    fontSize: 13,
    color: "#000000",
    // fontFamily: "ZenAntiqueSoft-Regular",
  },
});