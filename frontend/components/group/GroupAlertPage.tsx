import React from "react";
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

const { width } = Dimensions.get("window");
const SIDE = 16;

type Alarm = { id: string; text: string; initial?: string; color?: string };

export default function GroupAlertPage({
  navigation,
  onAddPress,
}: {
  navigation?: any;
  onAddPress?: () => void;
}) {
  const alarms: Alarm[] = [
    { id: "1", text: "저녁 약속 투표가 올라왔어요!", initial: "R", color: "#10B981" },
    { id: "2", text: "공부 모임 투표가 올라왔어요!", initial: "R", color: "#10B981" },
  ];

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.headerWrap}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>back</Text>
        </TouchableOpacity>
        <View style={{ width: 64 }} />
      </View>

      <Text style={styles.title}>그룹 알람</Text>

      {/* + 일정 추가 버튼 (공지 텍스트 없음) */}
      <View style={{ paddingHorizontal: SIDE, marginTop: 12 }}>
        <TouchableOpacity style={styles.addBtn} activeOpacity={0.85}
        onPress={() => navigation.navigate('GroupAlertMakePage')}
        >
          <View style={styles.plusCircle}>
            <Icon name="add" size={18} color="#fff" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.addTitle}>일정 추가</Text>
            <Text style={styles.addSub}>새 알람/공지 작성</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* 알람 리스트 */}
      <ScrollView
        style={{ flex: 1, marginTop: 14 }}
        contentContainerStyle={{ paddingHorizontal: SIDE, paddingBottom: 16 }}
      >
        <View style={{ gap: 10 }}>
          {alarms.map((a) => (
            <View key={a.id} style={styles.alarmItem}>
              <View
                style={[
                  styles.avatar,
                  { backgroundColor: a.color ?? "#10B981" },
                ]}
              >
                <Text style={styles.avatarText}>{a.initial ?? "R"}</Text>
              </View>
              <Text style={styles.alarmText} numberOfLines={2}>
                {a.text}
              </Text>
            </View>
          ))}
        </View>

        {/* 아래 여백(목업처럼 공간 확보) */}
        <View style={styles.blankBox}>
          <Text style={styles.blankText}>알람이 이 영역에 표시됩니다.</Text>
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
    gap: 2,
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
    gap: 12,
    borderRadius: CARD_RADIUS,
    backgroundColor: "#fff",
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#E5E7EB",
    marginBottom: 15,
    // shadow
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  plusCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#111827",
    alignItems: "center",
    justifyContent: "center",
  },
  addTitle: { fontSize: 15, fontWeight: "600", color: "#111827" },
  addSub: { fontSize: 12, color: "#6B7280", marginTop: 2 },

  alarmItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#fff",
    borderRadius: CARD_RADIUS,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#E5E7EB",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 1,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { color: "#fff", fontWeight: "700" },
  alarmText: { flex: 1, color: "#1F2937", fontSize: 15 },

  blankBox: {
    marginTop: 12,
    borderRadius: CARD_RADIUS,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#E5E7EB",
    backgroundColor: "#fff",
    padding: 14,
  },
  blankText: { color: "#9CA3AF", fontSize: 13 },
});
