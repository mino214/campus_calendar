// FIXME : 
// TODO  : 아직 화면 구현을 못해서 해야함, 
// 결과적으로 앞에서 OCR이나 수업 검색으로 찾은 수업 목록이 떠야함

// 앞서 찾은 수업 정보가 떠야하는 뷰

import React from "react";
import {
  Dimensions,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity
} from "react-native";


const { width: SCREEN_W } = Dimensions.get("window");
const BASE = 393; // 원본 디자인 기준
const s = (n: number) => (SCREEN_W / BASE) * n;

export default function ConfirmTimetableScreen() {
  
  const onPressAdd = () => {
    console.log("추가하기 pressed");
  };

  const onPressEdit = (id: number) => {
    console.log("edit pressed: ", id);
  };

  const onPressNext = () => {
    console.log("next pressed");
  };

  return (
    <SafeAreaView style={styles.safe}>        

        {/* 타이틀 */}
        <Text style={styles.title}>다음 시간표가 맞나요</Text>

        {/* 추가하기 */}
        <TouchableOpacity
          onPress={onPressAdd}
          accessibilityRole="button"
          style={styles.addButton}
          activeOpacity={0.8}
        >
          <Text style={styles.addText}>추가하기</Text>
        </TouchableOpacity>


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
  header: {
    width: "100%",
    paddingTop: s(21),
    paddingBottom: s(19),
    paddingHorizontal: s(16),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  levels: {
    width: s(100),
    height: s(22),
    position: "absolute",
    right: s(16),
    top: s(21),
  },
  scrollContent: {
    alignItems: "center",
    paddingBottom: s(40),
  },
  bgBox: {
    position: "absolute",
    top: s(230),
    left: (SCREEN_W - s(363)) / 2,
    width: s(363),
    height: s(415),
    backgroundColor: "#d9d9d9",
    borderRadius: s(21),
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#000",
    opacity: 0.09,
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
  listWrap: {
    position: "absolute",
    top: s(261),
    left: s(66),
    width: s(254),
  },
  itemWrap: {
    position: "relative",
    minHeight: s(50),
  },
  itemText: {
    width: s(201),
    opacity: 0.8,
    color: "#000",
    fontSize: 15,
    lineHeight: 20,
  },
  divider: {
    position: "absolute",
    width: s(254),
    height: StyleSheet.hairlineWidth,
    backgroundColor: "#00000066",
  },
  editButton: {
    position: "absolute",
    width: s(42),
    height: s(35),
    backgroundColor: "#000",
    borderRadius: s(10),
    opacity: 0.9,
    alignItems: "center",
    justifyContent: "center",
  },
  editText: {
    color: "#fff",
    fontSize: 13,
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
});
