import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons as Icon } from "@expo/vector-icons";

import type { Alarm, Notice } from "../../api/types";
import { fetchGroupAlarms, fetchGroupNotice } from "../../api/AlarmApi";

const { width } = Dimensions.get("window");
const SIDE = 16;

export default function GroupAlertPage({ navigation, route }: any) {
  const groupId = route?.params?.groupId;

  const [alarms, setAlarms] = useState<Alarm[]>([]);
  const [notice, setNotice] = useState<Notice | null>(null);

  useEffect(() => {
    if (!groupId) return;

    const load = async () => {
      try {
        const a = await fetchGroupAlarms(groupId);
        const n = await fetchGroupNotice(groupId);

        setAlarms(a);
        setNotice(n);
      } catch (e) {
        console.warn("그룹 알람/공지 로드 실패:", e);
      }
    };

    load();
  }, [groupId]);

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.headerWrap}>
        <TouchableOpacity style={[styles.backBtn, {backgroundColor: '#F4F4F5'}]} onPress={() => navigation.goBack()}>
          <Icon name="chevron-back" size={26} color="#000" />
        </TouchableOpacity>
        <View style={{ width: 64 }} />
      </View>

      <Text style={styles.title}>그룹 알람</Text>

      {/* 일정 추가 버튼 */}
      <View style={{ paddingHorizontal: SIDE, marginTop: 12 }}>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => navigation.navigate("GroupAlertMakePage", { groupId })}
        >
          <View style={styles.plusCircle}>
            <Icon name="add" size={18} color="#fff" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.addTitle}>공지 사항 추가</Text>
            <Text style={styles.addSub}>알람 발송</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* 콘텐츠 */}
      <ScrollView
        style={{ flex: 1, marginTop: 14 }}
        contentContainerStyle={{ paddingHorizontal: SIDE, paddingBottom: 20 }}
      >
        {/* 공지 */}
        <View style={styles.noticeCard}>
          <Text style={styles.noticeTitle}>최신 공지사항</Text>
          <Text style={styles.noticeContent}>
            {notice?.content ?? "아직 등록된 공지가 없습니다."}
          </Text>
        </View>

        {/* 알람 리스트 */}
        <View style={{ marginTop: 20, gap: 10 }}>
          {alarms.length === 0 && (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>알람이 없습니다.</Text>
            </View>
          )}

          {alarms.map((a) => (
            <View key={a.id} style={styles.alarmItem}>
              <View style={[styles.avatar, { backgroundColor: "#4CAF50" }]}>
                <Text style={styles.avatarText}>
                  {a.type === "notice_changed" ? "N" : "A"}
                </Text>
              </View>

              <Text style={styles.alarmText}>
                {a.type === "notice_changed"
                  ? "공지사항이 업데이트되었습니다."
                  : "새로운 일정/약속 알람이 도착했습니다."}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const CARD_RADIUS = 18;

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F4F4F5" },

  headerWrap: {
    paddingHorizontal: SIDE,
    marginTop: 6,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "#adadad",
  },
  backText: { color: "#FFF", fontSize: 13 },

  title: {
    textAlign: "center",
    fontSize: 30,
    fontWeight: "300",
    color: "#111827",
    marginTop: 40,
    marginBottom: 30,
  },

  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: CARD_RADIUS,
    backgroundColor: "#fff",
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  plusCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#111827",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  addTitle: { fontSize: 15, fontWeight: "600", color: "#111827" },
  addSub: { fontSize: 12, color: "#6B7280", marginTop: 1 },

  noticeCard: {
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: CARD_RADIUS,
    borderColor: "#E5E7EB",
    borderWidth: 1,
  },
  noticeTitle: { fontSize: 16, fontWeight: "700", marginBottom: 6 },
  noticeContent: { fontSize: 14, color: "#444" },

  alarmItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: CARD_RADIUS,
    padding: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  avatarText: { color: "#fff", fontWeight: "700" },
  alarmText: { flex: 1, color: "#1F2937", fontSize: 15 },

  emptyBox: {
    padding: 20,
    backgroundColor: "#fff",
    borderRadius: CARD_RADIUS,
    borderColor: "#E5E7EB",
    borderWidth: 1,
    alignItems: "center",
  },
  emptyText: { color: "#999", fontSize: 14 },
});