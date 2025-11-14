import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView, Dimensions, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons as Icon } from "@expo/vector-icons";

import { fetchWeeklySchedule } from "../../api/scheduleApi/getFriendSchedule";
import type { ScheduleItem } from "../../api/scheduleApi/getFriendSchedule";

const HOUR_START = 9;
const HOUR_END = 24;
const HOUR_HEIGHT = 64;

const { width } = Dimensions.get("window");
const SIDE_PAD = 16;

const TIME_LABEL_WIDTH = 40;
const GRID_MARGIN_LEFT = 10;
const COL_GAP = 6;

const DAYS = ["월", "화", "수", "목", "금", "토", "일"];
const NUM_COLS = DAYS.length;

const EFFECTIVE_WIDTH =
  width - SIDE_PAD * 2 - TIME_LABEL_WIDTH - GRID_MARGIN_LEFT;

const COL_WIDTH = (EFFECTIVE_WIDTH - COL_GAP * (NUM_COLS - 1)) / NUM_COLS;

const COLORS = [
  "#FF6B6B", "#4DABF7", "#FCC419", "#69DB7C", "#845EF7",
  "#FFA94D", "#63E6BE", "#74C0FC", "#FF8787", "#FFD43B"
];

// "09:30" → 9.5
const parseTime = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h + m / 60;
};

type Props = { navigation: any, route: any };

export default function FriendTimetableScreen({ navigation, route }: Props) {
  const { id, nickname } = route.params;  // 친구 userId + nickname

  const [events, setEvents] = useState<ScheduleItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  // 서버에서 시간표 가져오기
  useEffect(() => {
    const load = async () => {
      try {
        const today = new Date();
        const data = await fetchWeeklySchedule(id, today);  // ← userId 전달 필수
        setEvents(data);
        console.log("Friend's Schedule Data:", data);
      } catch (e) {
        console.log(e);
        setError("시간표를 불러오지 못했습니다.");
      }
    };
    load();
  }, [id]);

  return (
    <SafeAreaView style={styles.safe}>
      
      {/* ====== 헤더 ====== */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={8}>
          <Icon name="chevron-back" size={26} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{nickname}님의 시간표</Text>
        <View style={{ width: 26 }} />
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.contentArea}>
        <View style={styles.calendarCard}>

          {error && <Text style={{ color: "red" }}>{error}</Text>}

          {/* ====== 요일 헤더 ====== */}
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <View style={{ width: TIME_LABEL_WIDTH }} />
            <View style={{ flexDirection: "row", width: EFFECTIVE_WIDTH }}>
              {DAYS.map((d) => (
                <Text key={d} style={[styles.dayText, { width: COL_WIDTH }]}>
                  {d}
                </Text>
              ))}
            </View>
          </View>

          {/* ====== 시간 레이블 + 주간 그리드 ====== */}
          <View style={styles.mainRow}>

            {/* 왼쪽 시간 레이블 */}
            <View style={styles.timeColumn}>
              {Array.from({ length: HOUR_END - HOUR_START + 1 }).map((_, i) => (
                <View key={`t-${i}`} style={styles.timeRow}>
                  <Text style={styles.timeText}>{HOUR_START + i}</Text>
                </View>
              ))}
            </View>

            {/* 주간 그리드 */}
            <View style={[styles.grid, { height: (HOUR_END - HOUR_START) * HOUR_HEIGHT }]}>
              
              {/* 세로줄 */}
              {Array.from({ length: NUM_COLS - 1 }).map((_, i) => (
                <View
                  key={`v-${i}`}
                  style={[
                    styles.vLine,
                    { left: (i + 1) * (COL_WIDTH + COL_GAP) - COL_GAP / 2 }
                  ]}
                />
              ))}

              {/* 가로줄 */}
              {Array.from({ length: HOUR_END - HOUR_START + 1 }).map((_, i) => (
                <View key={`h-${i}`} style={[styles.hLine, { top: i * HOUR_HEIGHT }]} />
              ))}

              {/* ====== 이벤트 박스 ====== */}
              {events.map((ev, index) => {
                const color = COLORS[index % COLORS.length];

                const dayIndex = ev.day_of_week; // 0~6
                const start = parseTime(ev.start_time);
                const end = parseTime(ev.end_time);

                const top = (start - HOUR_START) * HOUR_HEIGHT;
                const height = (end - start) * HOUR_HEIGHT - 6;
                const left = dayIndex * (COL_WIDTH + COL_GAP);

                return (
                  <View
                    key={ev.id}
                    style={[
                      styles.eventBox,
                      { top, left, width: COL_WIDTH, height, backgroundColor: color }
                    ]}
                  >
                    <Text numberOfLines={2} style={styles.eventTitle}>{ev.title}</Text>
                    {ev.memo && <Text numberOfLines={1} style={styles.eventRoom}>{ev.memo}</Text>}
                  </View>
                );
              })}

            </View>
          </View>

        </View>
      </ScrollView>
    </SafeAreaView>
  );
}


const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fff" },

  header: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingHorizontal: 12, paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: "#eee",
  },
  headerTitle: { fontSize: 18, fontWeight: "700", color: "#111" },

  scroll: { flex: 1 },
  contentArea: { paddingHorizontal: SIDE_PAD, paddingBottom: 16 },

  calendarCard: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 12,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 2,
  },

  dayText: { fontSize: 12, color: "#777", textAlign: "center" },

  mainRow: { flexDirection: "row", marginTop: 4 },

  timeColumn: { width: TIME_LABEL_WIDTH },
  timeRow: { height: HOUR_HEIGHT, justifyContent: "center" },
  timeText: { fontSize: 12, color: "#888", textAlign: "right", paddingRight: 4 },

  grid: {
    marginLeft: GRID_MARGIN_LEFT,
    width: EFFECTIVE_WIDTH,
    borderRadius: 14,
    backgroundColor: "#fff",
    overflow: "hidden",
  },

  vLine: { position: "absolute", top: 0, bottom: 0, width: 1, backgroundColor: "#eee" },
  hLine: { position: "absolute", left: 0, right: 0, borderTopWidth: 1, borderTopColor: "#eee" },

  eventBox: { position: "absolute", borderRadius: 8, padding: 6 },
  eventTitle: { fontSize: 11, fontWeight: "700", color: "#fff" },
  eventRoom: { fontSize: 10, color: "#f7f7f7", marginTop: 2 },
});