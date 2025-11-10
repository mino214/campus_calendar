import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  StatusBar,
  Alert,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons as Icon } from "@expo/vector-icons";
import DateTimePicker, { DateTimePickerEvent } from "@react-native-community/datetimepicker";

const { width: SCREEN_W } = Dimensions.get("window");
const s = (n: number) => (SCREEN_W / 393) * n;

export default function AppointmentRecommendTime({ route, navigation }: any) {
  const { title, memo, selectedFriends } = route.params;
  const insets = useSafeAreaInsets();

  // 시간 상태
  const [startTime, setStartTime] = useState(new Date("2025-01-01T09:00:00"));
  const [endTime, setEndTime] = useState(new Date("2025-01-01T10:00:00"));
  const [showPicker, setShowPicker] = useState<"none" | "start" | "end">("none");

  // “아무 시간이든 괜찮아요” 체크 상태
  const [anyTimeOk, setAnyTimeOk] = useState(false);

  // 시간 포맷 함수
  const formatTime = (d: Date) => d.toTimeString().substring(0, 5);

  // 피커 onChange
  const onChange = (event: DateTimePickerEvent, selectedValue?: Date) => {
    setShowPicker("none");
    if (!selectedValue) return;

    if (showPicker === "start") {
      setStartTime(selectedValue);
    } else if (showPicker === "end") {
      if (selectedValue < startTime) {
        Alert.alert("오류", "종료 시간은 시작 시간보다 빠를 수 없습니다.");
        return;
      }
      setEndTime(selectedValue);
    }
  };

  // 다음 버튼 클릭
  const handleNext = () => {
    navigation.navigate("AppointmentSelectDays", {
      title,
      memo,
      selectedFriends,
      startTime,
      endTime,
      anyTimeOk,
    });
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
        <Text style={styles.title}>선호하는 시간을 선택해주세요</Text>

        {/* 시간 선택 */}
        <TouchableOpacity
          style={styles.selectorBox}
          onPress={() => setShowPicker("start")}
        >
          <Text style={styles.selectorLabel}>START</Text>
          <Text style={styles.selectorValue}>{formatTime(startTime)}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.selectorBox}
          onPress={() => setShowPicker("end")}
        >
          <Text style={styles.selectorLabel}>END</Text>
          <Text style={styles.selectorValue}>{formatTime(endTime)}</Text>
        </TouchableOpacity>

        {/* “아무 시간이든 괜찮아요” 토글 */}
        <TouchableOpacity
          style={[
            styles.anytimeBox,
            anyTimeOk && { backgroundColor: "#007AFF" },
          ]}
          onPress={() => setAnyTimeOk(!anyTimeOk)}
        >
          <Text
            style={[
              styles.anytimeText,
              anyTimeOk && { color: "white", fontWeight: "bold" },
            ]}
          >
            아무 시간이든 괜찮아요
          </Text>
        </TouchableOpacity>

        {/* 다음 버튼 */}
        <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
          <Text style={styles.nextButtonText}>Next</Text>
        </TouchableOpacity>

        {/* 피커 */}
        {showPicker !== "none" && (
          <DateTimePicker
            value={showPicker === "start" ? startTime : endTime}
            mode="time"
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
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  innerContainer: {
    alignItems: "center",
    flex: 1,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#111827",
    marginVertical: 40,
  },
  selectorBox: {
    width: "90%",
    height: 60,
    backgroundColor: "#F1F3F5",
    borderRadius: 12,
    paddingHorizontal: 20,
    marginVertical: 10,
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
  anytimeBox: {
    width: "90%",
    height: 55,
    backgroundColor: "#F1F3F5",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 40,
  },
  anytimeText: {
    fontSize: 17,
    color: "#333333",
  },
  nextButton: {
    width: "40%",
    height: 45,
    backgroundColor: "#007AFF",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 60,
  },
  nextButtonText: {
    color: "white",
    fontSize: 18,
    fontWeight: "600",
  },
});