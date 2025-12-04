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
    promptText,
  } = route.params;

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
    let isMounted = true;

    const run = async () => {
      try {
        // const me = await fetchCurrentUser();
        // const creatorId = Number(me.userId);

        const appointment = {
          title,
          memo,
          preferStartTime: toHHMM(startTime),
          preferEndTime: toHHMM(endTime),
          activityTime,
          startSearchDate: startDate,
          endSearchDate: endDate,
        };

        const memberIds: number[] = selectedFriends.map((id: string) =>
          Number(id)
        );

        /*
        const res = await createAppointment(
          groupId,
          creatorId,
          appointment,
          memberIds
        );

        const data =
          Array.isArray(res?.data) ? res.data : res?.data?.candidates;

        const candidates = data ?? [];

        if (!Array.isArray(candidates) || candidates.length === 0) {
          throw new Error("추천 결과 없음");
        }
        */

        const candidates = await createAppointment(
          groupId,
          // creatorId,
          appointment,
          memberIds,
        );

        if (!candidates || candidates.length === 0) {
          throw new Error("추천 결과 없음");
        }

        console.log(candidates);

        if (!isMounted) return;

        setStatus("success");

        navigation.navigate(
          'AppointmentResultListScreen', {
            groupId: groupId,
            candidates: candidates
          }
        );

        return; // 이거 없으면 다시 렌더되면서 undefined 뜸

      } catch (err) {
        console.error("약속 생성 실패:", err);

        if (!isMounted) return;
        setStatus("error");

        navigation.replace("AppointmentResultFail", {
          title,
          errorMessage: String(err),
        });
      }
    };

    run();

    // 🔥 Cleanup (unmount 시 setState 차단)
    return () => {
      isMounted = false;
    };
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