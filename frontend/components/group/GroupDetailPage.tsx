// src/group/GroupDetailPage.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Alert,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons as Icon } from "@expo/vector-icons";
import {
  leaveGroup,
  fetchGroupSchedules,
} from "../../api/groupApi";

const HOUR_START = 8;
const HOUR_END = 22;
const HOUR_HEIGHT = 64;

const { width } = Dimensions.get("window");
const SIDE_PAD = 16;
const COL_GAP = 6;
const DAYS = ["월", "화", "수", "목", "금", "토"];
const NUM_COLS = DAYS.length;
const GRID_WIDTH = width - SIDE_PAD * 2;
const COL_WIDTH = (GRID_WIDTH - COL_GAP * (NUM_COLS - 1)) / NUM_COLS;

/** 이벤트(시간표 블록) 타입 */
type TimetableEvent = {
  id: string | number;
  title: string;
  room?: string | null;
  day: number;   // 0 = 월 ...
  start: number;
  end: number;
  color: string;
  startTime: string;   // ISO
  endTime: string;     // ISO
  dayOfWeek: number;
};

// 색상 팔레트
const COLOR_PALETTE = [
  "#FF4D4D",
  "#FF8A00",
  "#FFC000",
  "#2ECC71",
  "#00C8FF",
  "#007BFF",
  "#6F00FF",
  "#FF00D4",
  "#00FFA3",
  "#FF5E7E",
  "#4CC9A6",
  "#F26B6B",
  "#F2C64D",
  "#B388FF",
  "#6DA8FF",
];
const getColorByIndex = (idx: number) =>
  COLOR_PALETTE[idx % COLOR_PALETTE.length];

/** ISO 문자열("2025-11-26T04:00:00.000Z") → 로컬 시간 기준 4.0, 13.5 이런 식으로 변환 */
const isoStringToHour = (value: string | null | undefined): number => {
  if (!value) return HOUR_START;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return HOUR_START;

  const h = d.getHours();      // 로컬 기준 시
  const m = d.getMinutes();    // 로컬 기준 분
  return h + m / 60;
};


function getMonday(date = new Date()) {
  const d = new Date(date);
  const day = d.getDay(); // 0=일, 1=월, ... 6=토
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); 
  d.setDate(diff);
  return d;
}

export default function GroupDetailPage({ route, navigation }: any) {
  const group = route?.params?.group;
  const [tab, setTab] = useState<"시간표" | "멤버" | "게시판">("시간표");

  const [events, setEvents] = useState<TimetableEvent[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!group?.groupId) return;
    loadTimetable();
  }, [group?.groupId]);

  /** ✅ 그룹 시간표 불러오기 */
  const loadTimetable = async () => {
    try {
      setLoading(true);

      // 서버가 주간 기준 startTime을 요구한다고 가정 → 오늘 날짜로 요청
      const monday = getMonday();
      const startDate = monday.toISOString().slice(0, 10); // YYYY-MM-DD

      const schedules = await fetchGroupSchedules(group.groupId, startDate);

      const mapped: TimetableEvent[] = schedules
        .filter((it) => it.startTime && it.endTime)
        .map((it, idx) => {
          const startHour = isoStringToHour(it.startTime!);
          const endHour = isoStringToHour(it.endTime!);

          const dayOfWeek = it.dayOfWeek ?? it.day_of_week ?? 0;

          return {
            id: it.id,
            title: it.title,
            room: it.memo ?? null,
            day: dayOfWeek,
            start: startHour,
            end: endHour,
            color: getColorByIndex(idx),
            startTime: it.startTime!,
            endTime: it.endTime!,
            dayOfWeek,
          };
        });

      // 9~18시 범위를 완전히 벗어난 일정은 제외
      const filtered = mapped.filter(
        (ev) => ev.end > HOUR_START && ev.start < HOUR_END
      );

      setEvents(filtered);
    } catch (e) {
      console.warn("그룹 시간표 불러오기 실패", e);
      Alert.alert("오류", "그룹 시간표를 불러오지 못했습니다.");
    } finally {
      setLoading(false);
    }
  };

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
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.replace("GroupMain")}
        >
          <Text style={styles.backText}>back</Text>
        </TouchableOpacity>

        {/* back 아래 한 줄: (아이콘+이름) | (벨, +) */}
        <View style={styles.groupBar}>
          <View style={styles.groupChip}>
            <View
              style={[
                styles.chipIcon,
                { backgroundColor: group?.color ?? "#3182F6" },
              ]}
            >
              <Text style={styles.chipIconText}>
                {group?.initial || "R"}
              </Text>
            </View>
            <Text style={styles.chipText} numberOfLines={1}>
              {group?.name ?? group?.groupName ?? ""}
            </Text>
          </View>

          <View style={styles.headerActions}>
            <TouchableOpacity
              style={styles.headerIconBtn}
              onPress={() =>
                navigation.navigate("GroupAlertPage", {
                  groupId: group.groupId,
                })
              }
            >
              <Icon name="notifications-outline" size={26} color="#000" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.headerIconBtn}
              onPress={() => navigation.navigate('AppointmentCreate', { groupId: group.groupId })}>

              <Icon name="add-outline" size={28} color="#000" />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* 2) 가운데 스크롤 영역 */}
      <ScrollView style={styles.scroll} contentContainerStyle={styles.contentArea}>
        {tab === "시간표" ? (
          <View style={styles.calendarCard}>
            {/* 요일 */}
            <View style={styles.daysHeader}>
              {DAYS.map((d) => (
                <Text
                  key={d}
                  style={[styles.dayText, { width: COL_WIDTH }]}
                >
                  {d}
                </Text>
              ))}
            </View>

            {/* 로딩 & 빈 상태 */}
            {loading && (
              <ActivityIndicator
                size="small"
                color="#777"
                style={{ marginBottom: 8 }}
              />
            )}
            {!loading && events.length === 0 && (
              <Text style={styles.emptyText}>
                등록된 그룹 일정이 없습니다.
              </Text>
            )}

            {/* 그리드 */}
            <View
              style={[
                styles.grid,
                { height: (HOUR_END - HOUR_START) * HOUR_HEIGHT },
              ]}
            >
              {/* 세로선 */}
              {Array.from({ length: NUM_COLS - 1 }).map((_, i) => (
                <View
                  key={`v-${i}`}
                  style={[
                    styles.vLine,
                    {
                      left:
                        (i + 1) * (COL_WIDTH + COL_GAP) - COL_GAP / 2,
                    },
                  ]}
                />
              ))}
              {/* 가로선 & 시간 라벨 */}
              {Array.from({ length: HOUR_END - HOUR_START + 1 }).map(
                (_, i) => (
                  <View
                    key={`h-${i}`}
                    style={[styles.hLine, { top: i * HOUR_HEIGHT }]}
                  >
                    <Text style={styles.hourLabel}>
                      {HOUR_START + i}
                    </Text>
                  </View>
                )
              )}

              {/* 이벤트 박스 */}
              {events.map((ev) => {
                const top = (ev.start - HOUR_START) * HOUR_HEIGHT;
                const height = (ev.end - ev.start) * HOUR_HEIGHT - 6;
                const left = ev.day * (COL_WIDTH + COL_GAP);

                return (
                  <TouchableOpacity
                    key={ev.id}
                    activeOpacity={0.9}
                    style={[
                      styles.eventBox,
                      { top, left, width: COL_WIDTH, height, backgroundColor: ev.color },
                    ]}
                    onPress={() =>
                      navigation.navigate("ScheduleFixPage1", {
                        groupId: group.groupId,
                        group,
                        schedule: {
                          id: ev.id,
                          title: ev.title,
                          memo: ev.room,
                          dayOfWeek: ev.dayOfWeek,
                          startTime: ev.startTime,
                          endTime: ev.endTime,
                        },
                      })
                    }
                  >
                    <Text numberOfLines={2} style={styles.eventTitle}>
                      {ev.title}
                    </Text>
                    {!!ev.room && (
                      <Text numberOfLines={1} style={styles.eventRoom}>
                        {ev.room}
                      </Text>
                    )}
                  </TouchableOpacity>
                );
              })}

            </View>
          </View>
        ) : tab === "멤버" ? (
          <View style={styles.placeholderCard}>
            <Text style={styles.placeholderTitle}>그룹 친구</Text>
            <Text style={styles.placeholderSub}>
              여기에 그룹원 목록이 표시됩니다. (더미)
            </Text>
          </View>
        ) : (
          <View style={styles.placeholderCard}>
            <Text style={styles.placeholderTitle}>그룹 게시판</Text>
            <Text style={styles.placeholderSub}>
              공지/게시글 목록 영역입니다. (더미)
            </Text>
          </View>
        )}
      </ScrollView>

      {/* 3) 하단 고정 바 */}
      <View style={styles.bottomFixed}>
        <TouchableOpacity onPress={() => handleGroupLeave(group.groupId)}>
          <Text style={styles.leaveLabel}>그룹 나가기</Text>
        </TouchableOpacity>

        <View style={styles.segment}>
          <TouchableOpacity
            onPress={() => setTab("시간표")}
            style={[
              styles.segBtn,
              tab === "시간표" && styles.segBtnActive,
            ]}
          >
            <Text
              style={[
                styles.segText,
                tab === "시간표" && styles.segTextActive,
              ]}
            >
              시간표
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() =>
              navigation.navigate("GroupMembersPage", { group })
            }
            style={styles.segBtn}
          >
            <Text style={styles.segText}>멤버</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() =>
              navigation.navigate("GroupBoardPage", { group })
            }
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

  emptyText: {
    marginLeft: 30,
    marginBottom: 8,
    fontSize: 12,
    color: "#999",
  },

  grid: {
    marginLeft: 30,
    borderRadius: 14,
    backgroundColor: "#fff",
    overflow: "hidden",
  },
  vLine: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: "#eee",
  },
  hLine: {
    position: "absolute",
    left: 0,
    right: 0,
    borderTopWidth: 1,
    borderTopColor: "#eee",
  },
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
