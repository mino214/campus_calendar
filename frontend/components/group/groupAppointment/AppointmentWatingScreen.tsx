import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  ActivityIndicator,
} from "react-native";

import { createAppointment } from "../../../api/AppointmentApi";
import { fetchCurrentUser } from "../../../api/userApi";

export default function AppointmentWatingScreen({ route, navigation }: any) {
  const {
    title,
    memo,
    selectedFriends,
    startTime,
    endTime,
    startDate,
    endDate,
    groupId,
    activityTime,
    promptText,    // 프롬프트 문구
  } = route.params;

  console.log("🔥 startDate =", startDate);
  console.log("🔥 endDate   =", endDate);
  console.log("🔥 startTime =", startTime);
  console.log("🔥 endTime   =", endTime);
  console.log("🔥 typeof startDate =", typeof startDate);
  console.log("🔥 typeof endDate   =", typeof endDate);

  const toHHMM = (d: string | Date) => {
    const date = new Date(d);
    return `${String(date.getHours()).padStart(2, "0")}:${String(
      date.getMinutes()
    ).padStart(2, "0")}`;
  };

  const [status, setStatus] = useState<"loading" | "success" | "error">(
    "loading"
  );

  useEffect(() => {
    const run = async () => {
      try {
        // 1) 현재 로그인 유저 정보
        const me = await fetchCurrentUser();
        const creatorId = Number(me.userId);
        console.log("현재 로그인한 사용자 ID:", creatorId);

        // 2) appointment 객체 (백엔드 Appointment 타입에 맞추기)
        const appointment = {
          title,
          memo,
          preferStartTime: toHHMM(startTime), // "09:00"
          preferEndTime: toHHMM(endTime),     // "15:00"
          activityTime,
          startSearchDate: startDate,         // "2025-11-10"
          endSearchDate: endDate,             // "2025-11-14"
        };

        // 3) members: number[] (userId 배열)
        const memberIds: number[] = selectedFriends.map((id: string) =>
          Number(id)
        );

        // 4) 프롬프트 문자열 (없으면 빈 문자열)
        const prompt = promptText ?? "";

        console.log(
          "📤 createAppointment 요청:",
          "groupId =", groupId,
          "creatorId =", creatorId,
          "appointment =", appointment,
          "members =", memberIds,
          "prompt =", prompt
        );

        // 5) API 호출 (AxiosResponse 반환 → .data에서 후보 배열 꺼내기)
        const res = await createAppointment(
          groupId,
          creatorId,
          appointment,
          memberIds,
         //prompt
        );

        const candidates = res.data; // 컨트롤러에서 candidates만 json으로 내려준다고 가정

        if (!candidates || candidates.length === 0) {
          throw new Error("추천 결과 없음");
        }

        setStatus("success");

        navigation.replace("GroupVoteScreen", {
          title,
          candidates,
          groupId,
        });
      } catch (err) {
        console.error("약속 생성 실패:", err);
        setStatus("error");

        navigation.replace("AppointmentResultFail", {
          title,
          errorMessage: String(err),
        });
      }
    };

    run();
  }, []);

  // 로딩 UI
  return (
    <View style={styles.container}>
      <Image
        source={require("../../../assets/images/main-icon.png")}
        style={styles.image}
      />
      <Text style={styles.title}>CC가 최적의 시간을 찾는 중이에요!</Text>
      <Text style={styles.subText}>잠시만 기다려주세요...</Text>
      <ActivityIndicator size="large" color="#007AFF" style={{ marginTop: 40 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  image: { width: 150, height: 150, resizeMode: "contain", marginBottom: 40 },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#111827",
    textAlign: "center",
    marginBottom: 8,
  },
  subText: { fontSize: 15, color: "#555555", textAlign: "center" },
});