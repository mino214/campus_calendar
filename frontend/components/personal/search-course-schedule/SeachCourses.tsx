// FIXME : 현재 expo-router를 이용해서 화면 전환을 하고 
// 있으므로, 다른 팀원들이 사용하는 네이게이터 형태로 바꿔야함
// TODO  : 서버 연결 후 테스트 필요, course -> lecture로 바꿔야함

// 검색으로 수업을 검색하거나 OCR로 넘어갈 수 있어야하는 뷰

import React, { useMemo, useState } from "react";
import {
  Dimensions,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { SafeAreaView } from 'react-native-safe-area-context';
import WheelPickerExpo from "react-native-wheel-picker-expo";
import { Ionicons as Icon } from '@expo/vector-icons';

const { width: SCREEN_W } = Dimensions.get("window");
const BASE = 393;
const s = (n: number) => (SCREEN_W / BASE) * n;

// ===== 학교 이름 받기.. =====
const SCHOOL_MASTER = [
  { code: "KNUT", label: "국립한국교통대학교" },
  { code: "KUG", label: "건국대학교(글로컬)" },
  { code: "CBNU", label: "충북대학교" },
  { code: "SEOULTECH", label: "서울과학기술대학교" },
  { code: "HYU", label: "한양대학교" },
];

type PickerItem = { label: string; value: string };

export default function FindCoursesScreen({ navigation }: any) {

  // ===== 상태 =====
  const [pickerOpen, setPickerOpen] = useState(false);
  const [selectedSchoolIndex, setSelectedSchoolIndex] = useState(0);
  const [searchValue, setSearchValue] = useState("");
  const [selectedCourses, setSelectedCourses] = useState<number[]>([]);

  // WheelPicker items (그 학교 선택 하는거임)
  const SCHOOL_ITEMS: PickerItem[] = useMemo(
    () => SCHOOL_MASTER.map((x) => ({ label: x.label, value: x.code })),
    []
  );
  const selectedSchoolLabel = SCHOOL_ITEMS[selectedSchoolIndex]?.label ?? "";

  // 서버에서 받아올 리스트라고 가정(수업 리스트)
  const courses = [
    { id: 0, name: "선형대수1", schedule: "월, 수", time: "13:00 ~ 15:00" },
    { id: 1, name: "선형대수2", schedule: "화, 목", time: "10:00 ~ 12:00" },

  ];

  const filteredCourses = useMemo(() => {
    const q = searchValue.trim().toLowerCase();
    if (!q) return courses;
    return courses.filter((c) =>
      `${c.name} ${c.schedule} ${c.time}`.toLowerCase().includes(q)
    );
  }, [searchValue, courses]);

  const toggleCourse = (courseId: number) => {
    setSelectedCourses((prev) =>
      prev.includes(courseId)
        ? prev.filter((id) => id !== courseId)
        : [...prev, courseId]
    );
  };

  const NextOCRButton = () => {
    console.log("next OCR pressed");
    navigation.navigate("UploadScreen");
  
  }

  const NextButton = () => {
    console.log("next pressed");
    navigation.navigate("ConfirmTimetableScreen");
  }

  return (
    <SafeAreaView style={styles.safe}>


      {/* 상단 헤더 뒤로 가기 */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="chevron-back" size={26} color="#000" />
        </TouchableOpacity>
      </View>

      {/* 상단 학교 선택 Pill */}
      <TouchableOpacity
        style={styles.schoolPill}
        onPress={() => setPickerOpen(true)}
        activeOpacity={0.8}
      >
        <View style={styles.pillDot} />
        <Text style={styles.pillText} numberOfLines={1}>
          {selectedSchoolLabel || "학교 선택"}
        </Text>
      </TouchableOpacity>

      {/* 검색 박스 */}
      <View style={styles.searchBox}>

        <TextInput
          value={searchValue}
          onChangeText={setSearchValue}
          placeholder="수업 이름 검색"
          placeholderTextColor="rgba(0,0,0,0.35)"
          style={styles.searchInput}
          returnKeyType="search"
        />
      </View>

      {/* 리스트 카드 */}
      <ScrollView
        contentContainerStyle={styles.wrap}
        style={styles.listScroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          {filteredCourses.map((course, idx) => {
            const isSelected = selectedCourses.includes(course.id);
            return (
              <TouchableOpacity
                key={course.id}
                style={[
                  styles.row,
                  idx !== filteredCourses.length - 1 && styles.rowDivider,
                ]}
                onPress={() => toggleCourse(course.id)}
                activeOpacity={0.85}
              >
                <View style={styles.rowLeft}>
                  <Text style={styles.courseName} numberOfLines={1}>
                    {course.name}
                  </Text>
                  <Text style={styles.courseMeta} numberOfLines={1}>
                    {course.schedule} | {course.time}
                  </Text>
                </View>

                {/* 우측 체크박스 */}
                <View style={[styles.checkbox, isSelected && styles.checkboxOn]}>

                </View>
              </TouchableOpacity>
            );
          })}

          {filteredCourses.length === 0 && (
            <View style={styles.emptyBox}>

              <Text style={styles.emptyText}>검색 결과가 없습니다.</Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* 이미지로 찾아보기 버튼 (연한 박스) */}
      <TouchableOpacity style={styles.softButton}
        activeOpacity={0.85}
        onPress={NextOCRButton}
      >

        <Text style={styles.softButtonText}>시간표 이미지 올려서 수업 찾기</Text>
      </TouchableOpacity>

      {/* Next 버튼 */}
      <TouchableOpacity
        style={styles.nextButton}
        activeOpacity={0.85}
        onPress={ NextButton}
      >
        <Text style={styles.nextButtonText}>next</Text>
      </TouchableOpacity>

      {/* 학교 선택 휠 */}
      <Modal transparent visible={pickerOpen} animationType="fade">
        <View style={styles.backdrop}>
          <View style={styles.sheet}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>학교 선택</Text>
              <TouchableOpacity onPress={() => setPickerOpen(false)}>

              </TouchableOpacity>
            </View>

            <WheelPickerExpo
              items={SCHOOL_ITEMS}
              initialSelectedIndex={selectedSchoolIndex}
              onChange={({ index }) => setSelectedSchoolIndex(index)}
              height={s(110)}
              width={s(200)}

            />

            <TouchableOpacity
              style={styles.sheetConfirm}
              onPress={() => setPickerOpen(false)}
              activeOpacity={0.9}
            >
              <Text style={styles.sheetConfirmText}>확인</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

/* ===== styles ===== */
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F2F2F2" },

   header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 12,
        paddingVertical: 12,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: "#eee",
    },

  wrap: {
    paddingVertical: s(20),
    paddingHorizontal: s(12),
    alignItems: "center",
  },

  // 상단 학교 선택 Pill
  schoolPill: {
    margin: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: s(10),
    paddingVertical: s(6),
    backgroundColor: "#ECECEC",
    borderRadius: 999,
    maxWidth: s(260),
    alignSelf: "center",
  },
  pillDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#36D16F",
  },
  pillText: {
    color: "#5A5A5A",
    fontSize: 13,
    maxWidth: s(200),
  },

  // 검색 박스
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: s(14),
    borderWidth: 1,
    borderColor: "#DADCE0",
    paddingHorizontal: s(12),
    height: s(40),
    backgroundColor: "#fff",
    marginTop: s(12),
    width: "90%",
    alignSelf: "center",
  },

  listScroll: {
    width: "100%",
    maxHeight: s(450),
    alignSelf: "center"
  },

  searchInput: { flex: 1, fontSize: 15, color: "#000", textAlign: "center" },

  // 카드(리스트 박스)
  card: {
    width: "90%",
    backgroundColor: "#fff",
    borderRadius: s(16),
    marginTop: s(12),
    paddingHorizontal: s(10),
    paddingVertical: s(6),
    borderWidth: 1,
    borderColor: "#E6E8EB",
    alignSelf: "center",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: s(10),
  },
  rowDivider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#E6E8EB",
  },
  rowLeft: { flex: 1, paddingRight: s(8) },
  courseName: { fontSize: 15, fontWeight: "600", color: "#222" },
  courseMeta: { marginTop: 2, fontSize: 12, color: "#6C6C6C" },

  // 우측 체크박스
  checkbox: {
    width: s(22),
    height: s(22),
    borderRadius: 6,
    borderWidth: 2,
    borderColor: "#007AFF",
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxOn: {
    backgroundColor: "#007AFF",
    borderColor: "#007AFF",
  },

  // 결과 없음
  emptyBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    justifyContent: "center",
    paddingVertical: s(14),
  },
  emptyText: { color: "#9AA0A6", fontSize: 13 },

  // 연한 박스 버튼 (아이콘+텍스트)
  softButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: s(16),
    backgroundColor: "#F5F7FA",
    borderRadius: s(14),
    paddingHorizontal: s(12),
    height: s(40),
    width: "90%",
    borderWidth: 1,
    borderColor: "#E6E8EB",
    justifyContent: "center",
    alignSelf: "center",
  },
  softButtonText: { color: "#6C6C6C", fontSize: 14, textAlign: "center" },

  // Next 버튼
  nextButton: {
    marginTop: s(18),
    width: "50%",
    height: s(40),
    borderRadius: 999,
    backgroundColor: "#1677FF",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
  },
  nextButtonText: { color: "#fff", fontWeight: "600" },

  // 휠 모달
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    alignItems: "center",
    justifyContent: "center",
    padding: s(16),
  },
  sheet: {
    width: "80%",
    maxWidth: s(320),
    backgroundColor: "#fff",
    borderRadius: s(16),
    justifyContent: "center",
    alignItems: "center",
    padding: s(14),
  },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    position: "relative",
    justifyContent: "center",
    marginBottom: s(6),
  },
  sheetTitle: { fontSize: 18, fontWeight: "700", color: "#111", textAlign: "center" },
  sheetConfirm: {
    marginTop: s(8),
    alignSelf: "center",
    backgroundColor: "#1677FF",
    paddingHorizontal: s(14),
    paddingVertical: s(8),
    borderRadius: 10,
  },
  sheetConfirmText: { color: "#fff", fontWeight: "600" },
});