// ConfirmTimeTableFinsh에서 최종확인 하면 넘어오는 화면 그냥 확정되었다는 화면과 문구 보여주고 fnish


import { useRouter } from "expo-router"; // 네비게이션으로 바꿔야함
import React from "react";
import {
    Dimensions,
    Image,
    SafeAreaView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";


const x222221 = require("../assets/images/main_iamge.png"); // 메인 일러스트


// 원본 디자인 기준 393px을 기준으로 스케일
const scale = (n: number) => (SCREEN_W / 393) * n;

const { width: SCREEN_W } = Dimensions.get("window");
const BASE = 393;
const s = (n: number) => (SCREEN_W / BASE) * n;


export default function WelcomeScreen() {
  const router = useRouter();


   const onPressFinish = () => {
    console.log("Finish pressed");
    // 여기 네이게이션으로 바꿔야 함(개인 시간표 볼 수 있게 하는 곳으로)
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.container}>
        {/* 상단 상태 영역 */}
      
        {/* 메인 일러스트 */}
        <Image
          source={x222221}
          style={styles.hero}
          resizeMode="cover"
          accessible
          accessibilityLabel="Campus Calendar illustration"
        />

        {/* 확인 문구 */}
        <View style={styles.copyWrap}>
          <Text style={styles.copy}>
          
            <Text style={styles.brand}>일정에 수업을 추가 했어요!</Text>
          </Text>
        </View>
           {/* Next 버튼 */}
        <TouchableOpacity
        style={styles.finishButton}
        activeOpacity={0.85}
         onPress={onPressFinish}
         >
        <Text style={styles.finishButtonText}>Finish</Text>
        </TouchableOpacity>
      </View>
      
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    minWidth: 393,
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
    fontWeight: "700",
  },
  divider: {
    width: scale(299),
    height: StyleSheet.hairlineWidth,
    backgroundColor: "#00000033",
    marginTop: scale(20),
  },

  finishButton: {
    marginTop: s(150),
    width: "50%",
    height: s(40),
    borderRadius: 999,
    backgroundColor: "#1677FF",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
  },
  finishButtonText: { color: "#fff", fontWeight: "600" },

});