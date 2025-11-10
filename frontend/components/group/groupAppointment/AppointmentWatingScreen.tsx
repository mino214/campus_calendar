import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  ActivityIndicator,
} from "react-native";

export default function AppointmentWatingScreen({ route, navigation }: any) {
  const { title, memo, selectedFriends, startTime, endTime, anyTimeOk } =
    route.params;

  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");

  useEffect(() => {
    const fetchResult = async () => {
      try {
        // 서버 요청 or AI 계산 (여기선 임시 딜레이)
        await new Promise((resolve) => setTimeout(resolve, 3000));

        // 🔹 예시: 실제 서버 호출
        // const response = await fetch("https://api.example.com/appointment/calculate", {
        //   method: "POST",
        //   headers: { "Content-Type": "application/json" },
        //   body: JSON.stringify({ title, memo, selectedFriends, startTime, endTime, anyTimeOk }),
        // });
        // const data = await response.json();

        // 요청 결과에 따라 분기
        const isSuccess = Math.random() > 0.2; // 20% 확률로 실패 시뮬레이션
        if (isSuccess) {
          setStatus("success");
          navigation.replace("AppointmentResultListScreen", {
            title,
            result: "success",
            // bestTime: data.bestTime,
          });
        } else {
          throw new Error("서버 계산 실패");
        }
      } catch (error) {
        console.error("서버 요청 실패:", error);
        setStatus("error");
        navigation.replace("AppointmentResultFail", {
          title,
          result: "error",
        });
      }
    };

    fetchResult();
  }, []);

  return (
    <View style={styles.container}>
      <Image
        source={require("../../../assets/images/main-icon.png")}
        style={styles.image}
      />
      <Text style={styles.title}>CC가 최적의 시간을 구하고 있어요!</Text>
      <Text style={styles.subText}>잠시만 기다려주세요</Text>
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
  image: {
    width: 150,
    height: 150,
    resizeMode: "contain",
    marginBottom: 40,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#111827",
    textAlign: "center",
    marginBottom: 8,
  },
  subText: {
    fontSize: 15,
    color: "#555555",
    textAlign: "center",
  },
});