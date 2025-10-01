// 앞써 선택한 수업 최종 확인 및 삭제 화면 

import { useRouter } from "expo-router"; // 이거 수정해야함
import React, { useState } from "react";
import {
  Dimensions,
  FlatList,
  SafeAreaView,  //import { SafeAreaView } from "react-native-safe-area-context"; 이걸로 바꾸라는 말이 있는데 이거 통일 시켜야하니 일단 보류
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";

const { width: SCREEN_W } = Dimensions.get("window");
const BASE = 393; // 원본 디자인 기준
const s = (n: number) => (SCREEN_W / BASE) * n;

export default function ConfirmTimetableScreen() {
  const router = useRouter();
  
  const onPressNext = () => {
    console.log("next pressed");
    router.push("/ConfireTimetableFinish"); // 여기 네이게이션으로 바꿔야 함

  };

  // 서버에서 받아올 리스트라고 가정
    const [courses, setCourses] = useState([
    { id: 0, name: "선형대수1", schedule: "월, 수", time: "13:00 ~ 15:00" },
    { id: 1, name: "선형대수2", schedule: "화, 목", time: "10:00 ~ 12:00" },
  ]);

    // 특정 수업 제거 함수 (빨간 점 클릭 시 실행)
  const removeOne = (id: number) =>
    setCourses((prev) => prev.filter((c) => c.id !== id));

  // FlatList가 각 항목을 어떻게 그릴지 정의
  const renderItem = ({ item }: { item: typeof courses[number] }) => (
  <View style={styles.row}>
    {/* 파란 알약 전체 */}
    <View style={styles.pill}>
      {/* 과목 텍스트 */}
      <Text style={styles.pillText} numberOfLines={1}>
        {item.name} | {item.schedule} | {item.time}
      </Text>

      {/* 알약 내부 오른쪽 끝 빨간 점 */}
      <TouchableOpacity style={styles.dot} onPress={() => removeOne(item.id)} />
    </View>
  </View>
);

  return (
    <SafeAreaView style={styles.safe}>        
        {/* 타이틀 */}
        <Text style={styles.title}>다음 시간표가 맞나요</Text>

          <View style={styles.card}>
               <FlatList
                 data={courses}                            // 보여줄 데이터
                 keyExtractor={(c) => String(c.id)}        // 고유 key
                 renderItem={renderItem}                   // 각 항목 UI
                 ItemSeparatorComponent={() => <View style={{ height: 10 }} />} // 항목 간격
                 contentContainerStyle={{ padding: 12 }}   // 내부 여백
                 showsVerticalScrollIndicator={false}      // 스크롤바 숨김
               />
          </View>
        {/* Next 버튼 */}
        <TouchableOpacity
          onPress={onPressNext}
          style={styles.nextButton}
          activeOpacity={0.85}
        >
          <Text style={styles.nextText}>next</Text>
        </TouchableOpacity>
    </SafeAreaView>
  );
}

/* ===== styles ===== */
const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  title: {
    marginTop: s(80),
    fontSize: 32,
    color: "#000",
    opacity: 0.66,
    textAlign: "center",
  },
  addButton: {
    position: "absolute",
    top: s(655),
    left: (SCREEN_W - s(52)) / 2, // 대략적 중앙 보정
    opacity: 0.5,
  },
  addText: {
    fontSize: 15,
    color: "#000",
    textDecorationLine: "underline",
  },

  nextButton: {
    position: "absolute",
    bottom: s(100),
    left: (SCREEN_W - s(167)) / 2,
    width: s(167),
    height: s(44),
    borderRadius: 40,
    backgroundColor: "#007AFF",
    justifyContent: "center",
    alignItems: "center",
  },
  nextText: {
    color: "#fff",
    fontSize: 16,
  },

    card: {
    width: "90%",
    alignSelf: "center",
    minHeight: 450,
    backgroundColor: "#F5F5F5",
    borderRadius: 24,

    // 그림자 효과 (iOS + Android)
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,

    overflow: "hidden",
  },
  // 한 줄 (알약 + 빨간 점)
  row: { flexDirection: "row", alignItems: "center" },

  // 파란 알약
  pill: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "#EAF1FF",
    borderRadius: 999,
    justifyContent: "space-between",
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  pillText: { color: "black", fontWeight: "600", flexShrink: 1,},

  // 빨간 점 (삭제용 버튼)
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#FF4D4F",
  },

});
