import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  StatusBar,
  Alert,
  TextInput
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons as Icon } from "@expo/vector-icons";
import DateTimePicker, { DateTimePickerEvent } from "@react-native-community/datetimepicker";

const { width: SCREEN_W } = Dimensions.get("window");
const s = (n: number) => (SCREEN_W / 393) * n;

export default function AppointmentRecommendTime({ route, navigation }: any) {
  const { title, memo, selectedFriends, groupId } = route.params;
  const insets = useSafeAreaInsets();

  const [startTime, setStartTime] = useState(new Date("2025-01-01T09:00:00"));
  const [endTime, setEndTime] = useState(new Date("2025-01-01T10:00:00"));
  const [showPicker, setShowPicker] = useState<"none" | "start" | "end" | "activity">("none");

  const [activityTime, setActivityTime] = useState<number>(1);
  // const [anyTimeOk, setAnyTimeOk] = useState(false);

  const [promptText, setPromptText] = useState("");

  const formatTime = (d: Date) => d.toTimeString().substring(0, 5);

  const onChange = (event: DateTimePickerEvent, selectedValue?: Date) => {
    if (!selectedValue) {
      setShowPicker("none");
      return;
    }

    if (showPicker === "start") {
      setStartTime(selectedValue);
    } else if (showPicker === "end") {
      if (selectedValue < startTime) {
        Alert.alert("오류", "종료 시간은 시작 시간보다 빠를 수 없습니다.");
        return;
      }
      setEndTime(selectedValue);
    }

    setShowPicker("none");
  };

  const handleNext = () => {
    navigation.navigate("AppointmentSelectDays", {
      title,
      memo,
      selectedFriends,
      startTime,
      endTime,
      activityTime,
      groupId,
      promptText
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
        <Text style={styles.title}>선호하는 시간대를 선택해주세요</Text>

        {/* START */}
        <TouchableOpacity
          style={styles.selectorBox}
          onPress={() => setShowPicker("start")}
        >
          <Text style={styles.selectorLabel}>START</Text>
          <Text style={styles.selectorValue}>{formatTime(startTime)}</Text>
        </TouchableOpacity>

        {/* END */}
        <TouchableOpacity
          style={styles.selectorBox}
          onPress={() => setShowPicker("end")}
        >
          <Text style={styles.selectorLabel}>END</Text>
          <Text style={styles.selectorValue}>{formatTime(endTime)}</Text>
        </TouchableOpacity>

        {/* Activity Time */}
        <TouchableOpacity
          style={styles.selectorBox}
          onPress={() => setShowPicker("activity")}
        >
          <Text style={styles.selectorLabel}>Activity</Text>
          <Text style={styles.selectorValue}>{activityTime}시간</Text>
        </TouchableOpacity>

        {/* "아무 시간이든 괜찮아요" */}
        {/*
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
              anyTimeOk && { color: "#fff", fontWeight: "700" },
            ]}
          >
            아무 시간이든 괜찮아요
          </Text>
        </TouchableOpacity>

        <Text style={{ width: "90%", marginTop: 25, fontSize: 16, fontWeight: "500" }}>
          추가 요청사항 (선택)
        </Text>

        <View
          style={{
            width: "90%",
            backgroundColor: "#F1F3F5",
            borderRadius: 12,
            padding: 12,
            marginTop: 10,
          }}
        >
          <TextInput
            placeholder="예: 아침 시간대는 피해주세요"
            value={promptText}
            onChangeText={setPromptText}
            style={{ fontSize: 15 }}
          />
        </View>

         */}

        <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
          <Text style={styles.nextButtonText}>Next</Text>
        </TouchableOpacity>

        {/* DateTimePicker */}
        {(showPicker === "start" || showPicker === "end") && (
          <DateTimePicker
            value={showPicker === "start" ? startTime : endTime}
            mode="time"
            is24Hour={true}
            display="spinner"
            onChange={onChange}
          />
        )}

        {/* Activity Time Picker (Custom Modal) */}
        {showPicker === "activity" && (
          <View style={styles.modalOverlay}>
            <View style={styles.modalBox}>
              <Text style={styles.modalTitle}>활동 시간 선택</Text>

              {[1, 2, 3, 4, 5, 6].map((h) => (
                <TouchableOpacity
                  key={h}
                  style={styles.modalOption}
                  onPress={() => {
                    setActivityTime(h);
                    setShowPicker("none");
                  }}
                >
                  <Text style={styles.optionText}>{h}시간</Text>
                </TouchableOpacity>
              ))}

              <TouchableOpacity
                style={styles.modalCancel}
                onPress={() => setShowPicker("none")}
              >
                <Text style={styles.cancelText}>취소</Text>
              </TouchableOpacity>
            </View>
          </View>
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
    textAlign: "center",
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
  selectorLabel: { fontSize: 16, fontWeight: "500" },
  selectorValue: { fontSize: 16, color: "#333" },

  anytimeBox: {
    width: "90%",
    height: 55,
    backgroundColor: "#F1F3F5",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 40,
  },
  anytimeText: { fontSize: 17 },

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

  // Modal styles
  modalOverlay: {
    position: "absolute",
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalBox: {
    width: "80%",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: "600",
    marginBottom: 10,
    textAlign: "center",
  },
  modalOption: {
    paddingVertical: 12,
    alignItems: "center",
  },
  optionText: { fontSize: 16 },
  modalCancel: {
    marginTop: 12,
    paddingVertical: 10,
    backgroundColor: "#eee",
    borderRadius: 10,
  },
  cancelText: {
    textAlign: "center",
    fontSize: 15,
  },
});