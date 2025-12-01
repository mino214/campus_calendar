import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import {
  fetchGroupMembers,
  fetchScheduleMembers,
  updateGroupSchedule,
} from "../../../api/groupApi"; // 경로 확인

type Props = {
  navigation: any;
  route: any;
};

// 참여 멤버 선택
export default function ScheduleFixPage2({ navigation, route }: Props) {
  const { groupId, group, schedule } = route.params;
  // schedule: { id, title, memo, startLocal, endLocal, dayOfWeek }

  const [members, setMembers] = useState<any[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    (async () => {
      try {
        // 그룹 전체 멤버
        const membersRes = await fetchGroupMembers(groupId);
        if (!isMounted) return;

        setMembers(membersRes);

        // 이미 참여 중인 멤버
        try {
          const scheduleMembersRes = await fetchScheduleMembers(
            groupId,
            schedule.id
          );
          if (!isMounted) return;

          setSelected(scheduleMembersRes.map((m: any) => m.id));
        } catch (err) {
          console.warn(
            "참여 멤버 로딩 실패, 전체 멤버만 사용합니다.",
            err
          );
          setSelected(membersRes.map((m: any) => m.id)); // 기본값: 전원 참여
        }
      } catch (e) {
        console.warn("멤버 로딩 실패", e);
        Alert.alert("오류", "멤버 정보를 불러오지 못했습니다.");
      } finally {
        if (isMounted) setLoading(false);
      }
    })();

    return () => {
      isMounted = false;
    };
  }, [groupId, schedule.id]);

  const toggle = (id: number) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleFinish = async () => {
    try {
      const body = {
        title: schedule.title,
        memo: schedule.memo,
        dayOfWeek: schedule.dayOfWeek,
        startTime: schedule.startLocal,
        endTime: schedule.endLocal,
        members: selected.map((id) => ({ userId: id })),
      };

      await updateGroupSchedule(groupId, schedule.id, body);

      Alert.alert("완료", "일정이 수정되었습니다!", [
        {
          text: "확인",
          onPress: () => navigation.navigate("GroupDetailPage", { group }),
        },
      ]);
    } catch (e) {
      console.warn("일정 수정 실패", e);
      Alert.alert("오류", "수정 중 문제가 발생했습니다.");
    }
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center" }}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={24} color="#000" />
        </TouchableOpacity>
      </View>

      <View style={styles.body}>
        <Text style={styles.title}>참여 멤버를 바꿀게요</Text>

        <Text style={styles.subtitle}>모든 인원이 참가해요</Text>

        <FlatList
          data={members}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => {
            const checked = selected.includes(item.id);
            const initial =
              (item.nickname ?? "")
                .trim()
                .charAt(0)
                .toUpperCase() || "?";

            return (
              <TouchableOpacity
                style={[styles.item, checked && styles.itemActive]}
                onPress={() => toggle(item.id)}
              >
                <View style={styles.circle}>
                  <Text style={styles.circleText}>{initial}</Text>
                </View>
                <Text style={styles.name}>{item.nickname}</Text>
              </TouchableOpacity>
            );
          }}
          contentContainerStyle={{ paddingBottom: 20 }}
        />

        <TouchableOpacity style={styles.finishBtn} onPress={handleFinish}>
          <Text style={styles.finishText}>finish</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fff" },
  header: { paddingHorizontal: 16, paddingVertical: 10 },
  body: { flex: 1, paddingHorizontal: 24 },
  title: { fontSize: 24, fontWeight: "600", marginBottom: 10, marginTop: 4 },
  subtitle: {
    fontSize: 13,
    color: "#666",
    textAlign: "right",
    marginBottom: 10,
  },
  item: {
    flexDirection: "row",
    backgroundColor: "#F5F5F5",
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    alignItems: "center",
    marginVertical: 5,
  },
  itemActive: {
    borderWidth: 2,
    borderColor: "#1E88FF",
    backgroundColor: "#EEF4FF",
  },
  circle: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: "#CCC",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  circleText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  name: { fontSize: 15, fontWeight: "500" },
  finishBtn: {
    marginTop: 20,
    marginBottom: 24,
    backgroundColor: "#007AFF",
    borderRadius: 24,
    paddingVertical: 12,
  },
  finishText: {
    textAlign: "center",
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
