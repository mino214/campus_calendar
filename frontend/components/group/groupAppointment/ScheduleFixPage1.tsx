import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Ionicons } from "@expo/vector-icons";
import { deleteGroupSchedule } from "../../../api/groupApi"; // 경로는 기존 파일과 동일하게

type Props = {
  navigation: any;
  route: any;
};

// 일정 기본 정보 + 삭제
export default function ScheduleFixPage1({ navigation, route }: Props) {
  const { groupId, group, schedule } = route.params;
  // schedule: { id, title, memo, dayOfWeek, startTime, endTime }

  const [title, setTitle] = useState(schedule.title ?? "");
  const [memo, setMemo] = useState(schedule.memo ?? "");

  const initialStart = new Date(schedule.startTime);
  const initialEnd = new Date(schedule.endTime);
  const initialDate = new Date(schedule.startTime);

  const [date, setDate] = useState(initialDate);
  const [startTime, setStartTime] = useState(initialStart);
  const [endTime, setEndTime] = useState(initialEnd);
  const [picker, setPicker] = useState<"date" | "start" | "end" | null>(null);

  // 날짜 + 시간 → 로컬 타임스탬프 문자열 (YYYY-MM-DDTHH:mm:00)
  const createLocalTimestamp = (d: Date, t: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    const hh = String(t.getHours()).padStart(2, "0");
    const mm = String(t.getMinutes()).padStart(2, "0");
    return `${y}-${m}-${day}T${hh}:${mm}:00`;
  };

  const handleNext = () => {
    if (endTime <= startTime) {
      Alert.alert("오류", "종료 시간이 시작 시간보다 빠를 수 없습니다.");
      return;
    }

    const startLocal = createLocalTimestamp(date, startTime);
    const endLocal = createLocalTimestamp(date, endTime);

    // JS getDay: 0=일 ~ 6=토 → 0=월 ~ 6=일 로 변환
    const dayOfWeek = (date.getDay() - 1 + 7) % 7;

    navigation.navigate("ScheduleFixPage2", {
      groupId,
      group,
      schedule: {
        id: schedule.id,
        title,
        memo,
        startLocal,
        endLocal,
        dayOfWeek,
      },
    });
  };

  const handleDelete = () => {
    Alert.alert("삭제", "정말 일정을 삭제하시겠습니까?", [
      { text: "취소", style: "cancel" },
      {
        text: "삭제",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteGroupSchedule(groupId, schedule.id);
            Alert.alert("완료", "일정이 삭제되었습니다.", [
              {
                text: "확인",
                onPress: () =>
                  navigation.navigate("GroupDetailPage", { group }),
              },
            ]);
          } catch (e) {
            Alert.alert("오류", "삭제 중 문제가 발생했습니다.");
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* back 버튼 */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={24} color="#000" />
        </TouchableOpacity>
      </View>

      <View style={styles.body}>
        <Text style={styles.title}>약속을 변경할게요</Text>

        <TextInput
          style={styles.input}
          value={title}
          onChangeText={setTitle}
          placeholder="약속 이름 입력"
        />

        <TextInput
          style={[styles.input, styles.memoInput]}
          value={memo}
          onChangeText={setMemo}
          placeholder="약속 내용을 알려주세요."
          multiline
        />

        {/* DAY */}
        <TouchableOpacity
          style={styles.row}
          onPress={() => setPicker("date")}
        >
          <Text style={styles.rowLabel}>DAY</Text>
          <Text style={styles.rowValue}>
            {date.toISOString().slice(0, 10).replace(/-/g, "/")}
          </Text>
        </TouchableOpacity>

        {/* HOUR */}
        <TouchableOpacity
          style={styles.row}
          onPress={() => setPicker("start")}
        >
          <Text style={styles.rowLabel}>HOUR</Text>
          <Text style={styles.rowValue}>
            {startTime.toTimeString().slice(0, 5)} ~{" "}
            {endTime.toTimeString().slice(0, 5)}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={handleDelete}>
          <Text style={styles.deleteText}>삭제하기</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.nextBtn} onPress={handleNext}>
          <Text style={styles.nextText}>next</Text>
        </TouchableOpacity>
      </View>

      {picker && (
        <DateTimePicker
          mode={picker === "date" ? "date" : "time"}
          value={
            picker === "date"
              ? date
              : picker === "start"
              ? startTime
              : endTime
          }
          onChange={(_, selected) => {
            if (!selected) {
              setPicker(null);
              return;
            }
            if (picker === "date") setDate(selected);
            if (picker === "start") setStartTime(selected);
            if (picker === "end") setEndTime(selected);
            setPicker(null);
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fff" },
  header: { paddingHorizontal: 20, paddingVertical: 10 },
  body: { flex: 1, paddingHorizontal: 30, paddingTop: 20 },
  title: { fontSize: 26, fontWeight: "600", marginBottom: 30 },
  input: {
    backgroundColor: "#F3F4F6",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 14,
    fontSize: 15,
  },
  memoInput: {
    height: 120,
    textAlignVertical: "top",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#F3F4F6",
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 16,
    marginTop: 10,
  },
  rowLabel: { fontSize: 15, color: "#555" },
  rowValue: { fontSize: 16, fontWeight: "600", color: "#111" },
  deleteText: {
    marginTop: 22,
    textAlign: "center",
    color: "#ff3b30",
    fontSize: 14,
  },
  nextBtn: {
    marginTop: 32,
    backgroundColor: "#007AFF",
    borderRadius: 24,
    paddingVertical: 12,
  },
  nextText: {
    color: "#fff",
    textAlign: "center",
    fontSize: 16,
    fontWeight: "600",
  },
});
