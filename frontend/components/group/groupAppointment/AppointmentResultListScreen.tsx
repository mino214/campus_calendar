import React from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";

export default function AppointmentResultListScreen({ route, navigation }: any) {
  const { title, candidates } = route.params;

  return (
    <ScrollView contentContainerStyle={styles.container}>

      <View style={styles.headerBox}>
        <Text style={styles.header}>약속이 생성되었어요! </Text>
        <View style={styles.headerUnderline} />
        <Text style={styles.subHeader}>제목: {title}</Text>
      </View>


      {candidates.map((item: any, index: number) => {
        const start = new Date(item.startTime);
        const end = new Date(item.endTime);

        return (
          <View key={index} style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardIndex}>{index + 1}</Text>
              <Text style={styles.cardTitle}>추천 시간</Text>
            </View>

            <Text style={styles.text}>
              {start.toLocaleString()} ~ {end.toLocaleString()}
            </Text>

            <Text style={styles.reason}>이유: {item.reason}</Text>

            {item.unavailableUsers && (
              <Text style={styles.unavailable}>
                참석 불가: {item.unavailableUsers.length}명
              </Text>
            )}
          </View>
        );
      })}

      <TouchableOpacity
        style={styles.homeBtn}
        onPress={() =>
          navigation.reset({
            index: 0,
            routes: [{ name: "MainPage" }],
          })
        }
      >
        <Text style={styles.homeBtnText}>메인으로 돌아가기</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    alignItems: "center",
    backgroundColor: "#F8F9FC",
  },

  headerBox: {
    width: "100%",
    alignItems: "center",
    marginTop: 45,
    marginBottom: 25,
  },

  header: {
    fontSize: 28,
    fontWeight: "800",
    color: "#1E293B",
    marginBottom: 10,
    textAlign: "center",
  },

  headerUnderline: {
    width: 70,
    height: 4,
    backgroundColor: "#3B82F6",
    borderRadius: 2,
    marginBottom: 15,
  },

  subHeader: {
    fontSize: 17,
    marginBottom: 20,
    color: "#475569",
    fontWeight: "500",
  },

  card: {
    width: "100%",
    padding: 18,
    borderRadius: 18,
    backgroundColor: "#FFFFFF",

    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 3,

    marginBottom: 18,
  },

  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },

  cardIndex: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#3B82F6",
    marginRight: 6,
  },

  cardTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#111827",
  },

  text: {
    fontSize: 15,
    color: "#374151",
    marginBottom: 8,
  },

  reason: {
    fontSize: 14,
    color: "#2563EB",
    fontWeight: "500",
    marginBottom: 6,
  },

  unavailable: {
    fontSize: 13,
    color: "#9CA3AF",
  },

  homeBtn: {
    width: "90%",
    backgroundColor: "#3B82F6",
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: "center",
    marginTop: 30,
  },

  homeBtnText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
});