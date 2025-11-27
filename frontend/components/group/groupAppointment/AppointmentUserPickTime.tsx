import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Alert,
  StatusBar,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons as Icon } from "@expo/vector-icons";
import DateTimePicker, { DateTimePickerEvent } from "@react-native-community/datetimepicker";

import type { CreateGroupScheduleDto } from "../../../api/types"
import { createGroupSchedule } from "../../../api/groupApi"

const { width: SCREEN_W } = Dimensions.get("window");
const s = (n: number) => (SCREEN_W / 393) * n;

export default function AppointmentUserPickTime({ route, navigation }: any) {
  const { title, memo, selectedFriends, groupId } = route.params;
  const insets = useSafeAreaInsets();

  console.log(selectedFriends);

  // 날짜/시간 상태
  const [date, setDate] = useState(new Date());
  const [startTime, setStartTime] = useState(new Date("2025-01-01T09:00:00"));
  const [endTime, setEndTime] = useState(new Date("2025-01-01T10:00:00"));

  // 어떤 피커를 띄울지
  const [showPicker, setShowPicker] = useState<"none" | "date" | "startTime" | "endTime">("none");
  const [timeSelectionStep, setTimeSelectionStep] = useState<"start" | "end">("start");

  // 시간 형식 서버에 맞게 보내기 
  const createFullTimestamp = (date: Date, time: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    const hours = String(time.getHours()).padStart(2, "0");
    const minutes = String(time.getMinutes()).padStart(2, "0");

    return `${year}-${month}-${day}T${hours}:${minutes}:00`;
  };

  // 날짜/시간 변경 핸들러
  const onChange = (event: DateTimePickerEvent, selectedValue?: Date) => {
    setShowPicker("none");

    if (selectedValue) {
      switch (showPicker) {
        case "date":
          setDate(selectedValue);
          break;
        case "startTime":
          if (timeSelectionStep === "start") {
            setStartTime(selectedValue);
            setTimeSelectionStep("end");
            setShowPicker("endTime");
          }
          break;
        case "endTime":
          if (selectedValue < startTime) {
            Alert.alert("오류", "종료 시간은 시작 시간보다 빠를 수 없습니다.");
            return;
          }
          setEndTime(selectedValue);
          break;
      }
    }
  };

  // 포맷 함수
  const formatDate = (d: Date) => d.toISOString().split("T")[0].replace(/-/g, "/");
  const formatTime = (d: Date) => d.toTimeString().substring(0, 5);

  const displayDate = formatDate(date);
  const displayTime = `${formatTime(startTime)}  ~  ${formatTime(endTime)}`;

  // 버튼 클릭 핸들러
  const showDatePicker = () => setShowPicker("date");
  const showTimePicker = () => {
    setTimeSelectionStep("start");
    setShowPicker("startTime");
  };

  const handleNext = async () => {
    try {
      const dayOfWeek = date.getDay() - 1 < 0 ? 6 : date.getDay() - 1;

      const startLocal = createFullTimestamp(date, startTime); 
      const endLocal = createFullTimestamp(date, endTime);

      const dto: CreateGroupScheduleDto = {
        title,
        memo,
        dayOfWeek,          
        startTime: startLocal,
        endTime: endLocal,
        members: selectedFriends.map((id: any) => ({
          userId: Number(id)
        }))
      };

      console.log(JSON.stringify(dto, null, 2));

      await createGroupSchedule(groupId, dto);

      navigation.navigate("AppointmentFinish");

    } catch (e) {
      console.warn("일정 생성 실패:", e);
      navigation.navigate("AppointmentResultFail");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.backHeader}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="chevron-back" size={26} color="#000" />
        </TouchableOpacity>
      </View>

      <View style={styles.innerContainer}>
        <Text style={styles.title}>원하는 시간을 선택 해 주세요.</Text>

        <TouchableOpacity style={styles.selectorBox} onPress={showDatePicker}>
          <Text style={styles.selectorLabel}>DAY</Text>
          <Text style={styles.selectorValue}>{displayDate}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.selectorBox} onPress={showTimePicker}>
          <Text style={styles.selectorLabel}>HOUR</Text>
          <Text style={styles.selectorValue}>{displayTime}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.button} onPress={handleNext}>
          <Text style={styles.buttonText}>Next</Text>
        </TouchableOpacity>

        {showPicker !== "none" && (
          <DateTimePicker
            value={
              showPicker === "date"
                ? date
                : showPicker === "startTime"
                  ? startTime
                  : endTime
            }
            mode={showPicker === "date" ? "date" : "time"}
            is24Hour={true}
            display="spinner"
            onChange={onChange}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  backHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  container: { flex: 1, backgroundColor: "#FFFFFF" },
  innerContainer: {
    alignItems: "center",
    paddingVertical: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#111827",
    marginTop: 50,
    marginBottom: 60,
  },
  selectorBox: {
    width: "85%",
    height: 70,
    backgroundColor: "#F1F3F5",
    borderRadius: 12,
    paddingHorizontal: 20,
    marginVertical: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  selectorLabel: {
    fontSize: 16,
    fontWeight: "500",
    color: "#333333",
  },
  selectorValue: {
    fontSize: 16,
    color: "#333333",
  },
  button: {
    width: "40%",
    height: 40,
    backgroundColor: "#007AFF",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 100,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "600",
  },
});