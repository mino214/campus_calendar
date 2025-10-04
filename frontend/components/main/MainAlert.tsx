// MainAlert.tsx
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons as Icon } from '@expo/vector-icons';

export default function MainAlert({ navigation }: any) {
  // 더미 알림 데이터
  const alerts = [
    { id: "1", label: "R", text: "RUST를 사랑하는 모임에서 약속 투표가 올라왔어요!", color: "#efefef", labelColor: "#4CAF50" },
    { id: "2", label: "A", text: "A프로젝트 팀플에서 공지가 올라왔어요!", color: "#efefef", labelColor: "#F44336" },
    { id: "3", label: "C", text: "독서 모임에서 의견이 올라왔어요!", color: "#efefef", labelColor: "#FFB300" },
    { id: "4", label: "CC", text: "(캠퍼스 캘린더) 이번 달 Recap이 올라왔어요!", color: "#efefef", labelColor: "#009688" },
  ];

  const renderItem = ({ item }: any) => (
    <View style={[styles.alertItem, { backgroundColor: item.color }]}>
      {item.label ? (
        <View style={[styles.labelCircle, { backgroundColor: item.labelColor }]}>
          <Text style={styles.labelText}>{item.label}</Text>
        </View>
      ) : (
        <View style={[styles.labelCircle, { backgroundColor: item.labelColor }]} />
      )}
      <Text style={styles.alertText}>{item.text}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      {/* 상단 헤더 뒤로 가기 */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="chevron-back" size={26} color="#000" />
        </TouchableOpacity>
      </View>

      <View style={styles.header2}>
        <Text style={styles.title}>알람</Text>
        <View style={{ width: 26 }} />
      </View>

      {/* 알림 리스트 */}
      <FlatList
        contentContainerStyle={styles.listWrap}
        data={alerts}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fff" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderBottomWidth: 0,
    borderBottomColor: "#eee",
  },
  header2: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 0,
    paddingVertical: 0,
    borderBottomWidth: 0,
    borderBottomColor: "#eee",
  },
  title: {
    fontSize: 35,
    fontWeight: "500",
    color: "#000",
  },
  listWrap: {
    padding: 20,
  },
  alertItem: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  labelCircle: {
    minWidth: 32,
    minHeight: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
    paddingHorizontal: 6,
  },
  labelText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
  },
  alertText: {
    flex: 1,
    fontSize: 14,
    color: "#333",
    fontWeight: "500",
  },
});
