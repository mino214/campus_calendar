import React, { useMemo, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons as Icon } from "@expo/vector-icons";
import { fetchGroups, leaveGroup } from "../../api/groupApi";

const HOUR_START = 9;
const HOUR_END = 18;
const HOUR_HEIGHT = 64;

const { width } = Dimensions.get("window");
const SIDE_PAD = 16;
const COL_GAP = 6;
const DAYS = ["월", "화", "수", "목", "금", "토"];
const NUM_COLS = DAYS.length;
const GRID_WIDTH = width - SIDE_PAD * 2;
const COL_WIDTH = (GRID_WIDTH - COL_GAP * (NUM_COLS - 1)) / NUM_COLS;

export default function GroupDetailPage({ route, navigation }: any) {
  const group = route?.params?.group;
  const [tab, setTab] = useState<"시간표" | "멤버" | "게시판">("시간표");

  const events = useMemo(
    () => [
      { id: "e1", title: "캡스톤디자인 (I)", room: "미래융합정보관(225)", day: 0, start: 9, end: 12, color: "#F27C7C" },
      { id: "e2", title: "컴퓨터네트워크", room: "미래융합정보관(216)", day: 4, start: 9, end: 10.5, color: "#6DA8FF" },
      { id: "e3", title: "컴퓨터네트워크", room: "미래융합정보관(216)", day: 3, start: 11, end: 12.5, color: "#6DA8FF" },
      { id: "e4", title: "웹프레임워크", room: "미래융합정보관(216)", day: 0, start: 13, end: 14, color: "#F2C64D" },
    ],
    []
  );

  const handleGroupLeave = (groupId: number) => {
    Alert.alert(
      "그룹 나가기",
      "정말로 그룹을 나가시겠습니까?",
      [
        { text: "취소", style: "cancel" },
        {
          text: "나가기",
          style: "destructive",
          onPress: async () => {
            try {
              await leaveGroup(groupId);

              Alert.alert("완료", "그룹에서 나갔습니다.");

              // 그룹 상세 → 그룹 메인으로 이동
              navigation.replace("GroupMain");

            } catch (e) {
              console.warn("탈퇴 실패", e);
              Alert.alert("오류", "그룹에서 나가는데 실패했습니다.");
            }
          },
        },
      ],
      { cancelable: true }
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* 1) 상단바 */}
      <View style={styles.headerArea}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.replace('GroupMain')}>
          <Text style={styles.backText}>back</Text>
        </TouchableOpacity>

        {/* back 아래 한 줄: (아이콘+이름) | (벨, +) */}
        <View style={styles.groupBar}>
          <View style={styles.groupChip}>
            <View style={[styles.chipIcon, { backgroundColor: group.color }]}>
              <Text style={styles.chipIconText}>{group.initial || "R"}</Text>
            </View>
            <Text style={styles.chipText} numberOfLines={1}>{group.name}</Text>
          </View>

          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.headerIconBtn}
              onPress={() => navigation.navigate('GroupAlertPage',{groupId : group.groupId})}>
              <Icon name="notifications-outline" size={26} color="#000" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.headerIconBtn}
             onPress={() => navigation.navigate('AppointmentCreate', { groupId: group.groupId })}>
              <Icon name="add-outline" size={28} color="#000" />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* 2) 가운데 스크롤 영역 (남은 공간 모두 차지) */}
      <ScrollView style={styles.scroll} contentContainerStyle={styles.contentArea}>
        {tab === "시간표" ? (
          <View style={styles.calendarCard}>
            {/* 요일 */}
            <View style={styles.daysHeader}>
              {DAYS.map((d) => (
                <Text key={d} style={[styles.dayText, { width: COL_WIDTH }]}>{d}</Text>
              ))}
            </View>

            {/* 그리드 */}
            <View style={[styles.grid, { height: (HOUR_END - HOUR_START) * HOUR_HEIGHT }]}>
              {Array.from({ length: NUM_COLS - 1 }).map((_, i) => (
                <View key={`v-${i}`} style={[styles.vLine, { left: (i + 1) * (COL_WIDTH + COL_GAP) - COL_GAP / 2 }]} />
              ))}
              {Array.from({ length: HOUR_END - HOUR_START + 1 }).map((_, i) => (
                <View key={`h-${i}`} style={[styles.hLine, { top: i * HOUR_HEIGHT }]}>
                  <Text style={styles.hourLabel}>{HOUR_START + i}</Text>
                </View>
              ))}

              {/* 이벤트 */}
              {events.map((ev) => {
                const top = (ev.start - HOUR_START) * HOUR_HEIGHT;
                const height = (ev.end - ev.start) * HOUR_HEIGHT - 6;
                const left = ev.day * (COL_WIDTH + COL_GAP);
                return (
                  <View key={ev.id} style={[styles.eventBox, { top, left, width: COL_WIDTH, height, backgroundColor: ev.color }]}>
                    <Text numberOfLines={2} style={styles.eventTitle}>{ev.title}</Text>
                    {ev.room && <Text numberOfLines={1} style={styles.eventRoom}>{ev.room}</Text>}
                  </View>
                );
              })}
            </View>
          </View>
        ) : tab === "멤버" ? (
          <View style={styles.placeholderCard}>
            <Text style={styles.placeholderTitle}>그룹 친구</Text>
            <Text style={styles.placeholderSub}>여기에 그룹원 목록이 표시됩니다. (더미)</Text>
          </View>
        ) : (
          <View style={styles.placeholderCard}>
            <Text style={styles.placeholderTitle}>그룹 게시판</Text>
            <Text style={styles.placeholderSub}>공지/게시글 목록 영역입니다. (더미)</Text>
          </View>
        )}
      </ScrollView>

      {/* 3) 하단 고정 바 (스크롤과 분리) */}
      <View style={styles.bottomFixed}>
        <TouchableOpacity onPress={() => handleGroupLeave(group.groupId)}>
          <Text style={styles.leaveLabel}>그룹 나가기</Text>
        </TouchableOpacity>

        <View style={styles.segment}>
          {/* 시간표 탭 (현재 화면 유지) */}
          <TouchableOpacity
            onPress={() => setTab("시간표")}
            style={[styles.segBtn, tab === "시간표" && styles.segBtnActive]}
          >
            <Text style={[styles.segText, tab === "시간표" && styles.segTextActive]}>시간표</Text>
          </TouchableOpacity>

          {/* 친구 탭  */}
          <TouchableOpacity
            onPress={() => navigation.navigate("GroupMembersPage", { group })}
            style={styles.segBtn}
          >
            <Text style={styles.segText}>멤버</Text>
          </TouchableOpacity>

          {/* 게시판 탭  */}
          <TouchableOpacity
            onPress={() => navigation.navigate("GroupBoardPage", { group })}
            style={styles.segBtn}
          >
            <Text style={styles.segText}>게시판</Text>
          </TouchableOpacity>
        </View>

      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fff" },

  /* ---------- 상단바 ---------- */
  headerArea: {
    paddingHorizontal: SIDE_PAD,
    paddingTop: 6,
    paddingBottom: 6,
  },
  backBtn: {
    alignSelf: "flex-start",
    paddingVertical: 4,
    paddingHorizontal: 20,
    borderRadius: 70,
    backgroundColor: "#adadad",
  },
  backText: { color: "#FFF" },

  groupBar: {
    marginTop: 12,
    paddingHorizontal: 4,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  groupChip: {
    flexShrink: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 12,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  chipIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  chipIconText: { color: "#fff", fontWeight: "700" },
  chipText: { fontSize: 16, color: "#111", maxWidth: width * 0.55 },

  headerActions: { flexDirection: "row" },
  headerIconBtn: { paddingHorizontal: 6 },

  /* ---------- 가운데 스크롤 영역 ---------- */
  scroll: { flex: 1 },
  contentArea: {
    paddingHorizontal: SIDE_PAD,
    paddingBottom: 16,
  },

  calendarCard: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 12,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 2,
  },
  daysHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginLeft: 30,
    marginBottom: 6,
  },
  dayText: { fontSize: 12, color: "#777", textAlign: "center" },

  grid: { marginLeft: 30, borderRadius: 14, backgroundColor: "#fff", overflow: "hidden" },
  vLine: { position: "absolute", top: 0, bottom: 0, width: 1, backgroundColor: "#eee" },
  hLine: { position: "absolute", left: 0, right: 0, borderTopWidth: 1, borderTopColor: "#eee" },
  hourLabel: {
    position: "absolute",
    left: -28,
    top: -8,
    width: 24,
    fontSize: 11,
    color: "#aaa",
    textAlign: "right",
  },
  eventBox: { position: "absolute", borderRadius: 8, padding: 6 },
  eventTitle: { fontSize: 11, fontWeight: "700", color: "#fff" },
  eventRoom: { fontSize: 10, color: "#f7f7f7", marginTop: 2 },

  placeholderCard: {
    marginTop: 16,
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 20,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  placeholderTitle: { fontSize: 16, fontWeight: "600", color: "#111" },
  placeholderSub: { marginTop: 6, color: "#777" },

  /* ---------- 하단 고정 바 ---------- */
  bottomFixed: {
    backgroundColor: "#fff",
    paddingVertical: 14,
    alignItems: "center",
  },
  leaveLabel: {
    color: "#999",
    marginBottom: 30,
    fontSize: 13,
    textDecorationLine: "underline",
  },
  segment: {
    flexDirection: "row",
    backgroundColor: "#F1F2F5",
    padding: 6,
    borderRadius: 24,
    alignItems: "center",
  },
  segBtn: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 18,
    marginHorizontal: 4,
  },
  segBtnActive: { backgroundColor: "#3182F6" },
  segText: { color: "#333", fontSize: 13 },
  segTextActive: { color: "#fff", fontWeight: "700" },
});
