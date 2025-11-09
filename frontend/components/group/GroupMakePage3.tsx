// GroupMakePage4.tsx
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  StatusBar,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// TODO: 실제 이미지 경로에 맞게 수정해줘!
import MainIcon from "../../assets/images/main-icon.png";

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get("window");
const s = (n: number) => (SCREEN_W / 393) * n;

// 가운데 일러스트 영역 대략 비율
const HERO_AREA_HEIGHT = SCREEN_H * 0.55;

type Props = {
  navigation: any;
};

export default function GroupMakePage3({ navigation }: Props) {
  const handleFinish = () => {
    // TODO: 완료 후 이동할 화면으로 변경
    // 예: navigation.reset({ index: 0, routes: [{ name: "GroupMain" }] });
    navigation.navigate("GroupMain");
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />

      {/* 상단 back 버튼 */}
      <View style={styles.backArea}>
        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backText}>back</Text>
        </TouchableOpacity>
      </View>

      {/* 전체 내용 영역 */}
      <View style={[styles.container, { paddingVertical: s(5) }]}>
        {/* 일러스트 영역 */}
        <View style={styles.heroArea}>
          <Image
            source={MainIcon}
            style={[
              styles.hero,
              {
                width: SCREEN_W * 0.72,
                height: SCREEN_W * 0.72,
              },
            ]}
            resizeMode="contain"
            accessible
            accessibilityLabel="그룹 생성 완료 일러스트"
          />
        </View>

        {/* 텍스트 */}
        <View style={styles.textArea}>
          <Text style={styles.title}>그룹이 생성되었어요!</Text>
        </View>

        {/* finish 버튼 */}
        <View style={styles.bottomArea}>
          <TouchableOpacity
            activeOpacity={0.9}
            style={styles.finishButton}
            onPress={() => navigation.navigate('GroupMain')}
          >
            <Text style={styles.finishText}>finish</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  backArea: {
    paddingTop: 10,
    paddingHorizontal: 24,
  },
  backButton: {
    paddingHorizontal: s(22),
    paddingVertical: s(6),
    borderRadius: 999,
    backgroundColor: "#E5E5EA",
    alignSelf: "flex-start",
  },
  backText: {
    fontSize: 13,
    color: "#FFF",
  },

  container: {
    flex: 1,
    alignItems: "center",
  },

  heroArea: {
    justifyContent: "center",
    alignItems: "center",
    marginTop: 100,
  },
  hero: {
    alignSelf: "center",
  },

  textArea: {
    marginBottom: 0,
    marginTop: 30,
    paddingHorizontal: 24,
  },
  title: {
    fontSize: 36,
    fontWeight: "100",
    color: "#333333",
    textAlign: "center",
  },
  bottomArea: {
    paddingBottom: 40,
  },
  finishButton: {
    width: 140,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#007AFF",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 180,
  },
  finishText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },
});
