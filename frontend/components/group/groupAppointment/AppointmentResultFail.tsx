import React from "react";
import { View, Text, StyleSheet, Image, TouchableOpacity } from "react-native";

export default function AppointmentResultFail({ navigation }: any) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>약속 시간 생성에 실패하였습니다... </Text>
      <Text style={styles.subText}>다시 시도하거나 다른 조건으로 진행해주세요.</Text>

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate("GroupMain")}
      >
        <Text style={styles.buttonText}>돌아가기</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 20,
  },
  image: {
    width: 180,
    height: 180,
    resizeMode: "contain",
    marginBottom: 40,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#E53935",
    textAlign: "center",
    marginBottom: 8,
  },
  subText: {
    fontSize: 15,
    color: "#555555",
    textAlign: "center",
    marginBottom: 40,
  },
  button: {
    backgroundColor: "#007AFF",
    paddingHorizontal: 40,
    paddingVertical: 14,
    borderRadius: 12,
  },
  buttonText: {
    color: "white",
    fontSize: 17,
    fontWeight: "600",
  },
});