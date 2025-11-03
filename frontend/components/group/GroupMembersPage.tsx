// src/group/GroupMembersPage.tsx
import React, { useMemo } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");
const SIDE_PAD = 16;

export default function GroupMembersPage({ route, navigation }: any) {
  const group = route?.params?.group ?? { name: "그룹", initial: "R", color: "#4CC9A6" };

  const members = useMemo(
    () => [
      { id: "m1", name: "RRR", initial: "R", color: "#4CC9A6" },
      { id: "m2", name: "ABC", initial: "A", color: "#F26B6B" },
      { id: "m3", name: "노랑이", initial: "Y", color: "#F2C64D" },
      { id: "m4", name: "보라돌이", initial: "V", color: "#B388FF" },
      { id: "m5", name: "파랑이", initial: "B", color: "#6DA8FF" },
    ],
    []
  );

  return (
    <SafeAreaView style={styles.safe}>
      {/* 상단: back 버튼만 */}
      <View style={styles.headerArea}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.replace('GroupMain')}>
          <Text style={styles.backText}>back</Text>
        </TouchableOpacity>
      </View>

      {/* 히어로 영역 (고정) */}
      <View style={styles.hero}>
        <View style={[styles.avatarBig, { backgroundColor: group.color }]}>
          <Text style={styles.avatarBigText}>{group.initial || "R"}</Text>
        </View>
        <Text style={styles.heroTitle}>{group.name}</Text>
        <TouchableOpacity>
          <Text style={styles.heroLink}>그룹 바꾸기</Text>
        </TouchableOpacity>
      </View>

      {/* 스크롤 가능한 멤버 리스트 */}
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <View style={styles.membersCard}>
          {members.map((m) => (
            <View key={m.id} style={styles.memberItem}>
              <View style={[styles.memberIcon, { backgroundColor: m.color }]}>
                <Text style={styles.memberIconText}>{m.initial}</Text>
              </View>
              <Text style={styles.memberName}>{m.name}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* 하단 고정 */}
      <View style={styles.bottomFixed}>
        <TouchableOpacity>
            <Text style={styles.inviteText}>친구 초대</Text>
        </TouchableOpacity>
        <View style={styles.segment}>
          <TouchableOpacity
            style={styles.segBtn}
            onPress={() => navigation.replace("GroupDetailPage", { group })}
          >
            <Text style={styles.segText}>시간표</Text>
          </TouchableOpacity>

          <View style={[styles.segBtn, styles.segBtnActive]}>
            <Text style={[styles.segText, styles.segTextActive]}>친구</Text>
          </View>

          {/* 게시판 탭  */}
           <TouchableOpacity
              onPress={() => navigation.navigate("GroupBoardPage", { group })}
              style={styles.segBtn}
           >
              <Text style={styles.segText}>게시판</Text>
           </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fff" },

  /* 상단 */
  headerArea: {
    paddingHorizontal: SIDE_PAD,
    paddingTop: 6,
    paddingBottom: 6,
  },
  backBtn: {
    alignSelf: "flex-start",
    paddingVertical: 4,
    paddingHorizontal: 20,
    borderRadius: 70,
    backgroundColor: "#adadad",
  },
  backText: { color: "#FFF" },

  /* 히어로 (고정) */
  hero: {
    backgroundColor: "#E5FBF3",
    alignItems: "center",
    paddingTop: 5,
    paddingBottom: 15,
    marginTop: 10,
  },
  avatarBig: {
    width: 112,
    height: 112,
    borderRadius: 56,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  avatarBigText: { color: "#000", fontWeight: "800", fontSize: 56 },
  heroTitle: { fontSize: 18, color: "#111", fontWeight: "600", marginTop: 6 },
  heroLink: { marginTop: 6, color: "#8A8A8A", fontSize: 13, textDecorationLine: "underline" },

  /* 스크롤 */
  scroll: {
    flex: 1,
    marginTop: 30,
  },
  scrollContent: {
    paddingHorizontal: SIDE_PAD,
    flexGrow: 1,
    paddingBottom: 16,
  },

  /* 멤버 카드 */
  membersCard: {
      backgroundColor: "#fff",
      borderRadius: 18,
      paddingVertical: 8,
      paddingHorizontal: 12,
      shadowColor: "#000",
      shadowOpacity: 0.08,
      shadowRadius: 8,
      shadowOffset: { width: 0, height: 4 },
      elevation: 2,
      borderWidth: 1,
      borderColor: "#eee",
      flexGrow: 1,
      justifyContent: "flex-start",
  },

  memberItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EFEFEF",
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 12,
    marginVertical: 6,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 1,
  },
  memberIcon: {
    width: 34,
    height: 34,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  memberIconText: { color: "#fff", fontWeight: "800" },
  memberName: { color: "#333", fontSize: 15 },

  /* 하단 */
  bottomFixed: {
    backgroundColor: "#fff",
    paddingVertical: 14,
    alignItems: "center",
  },
  inviteText: {
    color: "#999",
    marginBottom: 30,
    fontSize: 13,
    textDecorationLine: "underline",
  },
  segment: {
    flexDirection: "row",
    backgroundColor: "#F1F2F5",
    padding: 6,
    borderRadius: 24,
    alignItems: "center",
  },
  segBtn: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 18,
    marginHorizontal: 4,
  },
  segBtnActive: { backgroundColor: "#3182F6" },
  segText: { color: "#333", fontSize: 13 },
  segTextActive: { color: "#fff", fontWeight: "700" },
});
