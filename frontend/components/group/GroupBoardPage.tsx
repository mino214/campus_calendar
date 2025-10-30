// src/group/GroupBoardPage.tsx
import React, { useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons as Icon } from "@expo/vector-icons";

const { width } = Dimensions.get("window");
const SIDE_PAD = 16;

// 하단 고정 영역(입력창+탭)의 총 높이 여유치
const BOTTOM_RESERVED = 180; // 필요시 160~200 사이에서 미세조정

export default function GroupBoardPage({ route, navigation }: any) {
  const group =
    route?.params?.group ?? { name: "그룹", initial: "R", color: "#4CC9A6" };

  const posts = useMemo(
    () => [
      { id: "p1", initial: "R", color: "#4CC9A6", author: "RRR", text: "확인" },
      {
        id: "p2",
        initial: "A",
        color: "#F26B6B",
        author: "ABC",
        text: "여러분 알람 가셨겠지만 금요일 확정이에요",
      },
      { id: "p3", initial: "Y", color: "#F2C64D", author: "노랑이", text: "투표 올렸습니다." },
      { id: "p4", initial: "V", color: "#B388FF", author: "보라돌이", text: "투표 올릴까요?" },
      { id: "p5", initial: "B", color: "#6DA8FF", author: "파랑이", text: "우리 언제 회의 하나요?" },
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

      {/* 히어로(고정) */}
      <View style={styles.hero}>
        <View style={[styles.avatarBig, { backgroundColor: group.color }]}>
          <Text style={styles.avatarBigText}>{group.initial || "R"}</Text>
        </View>
        <Text style={styles.heroTitle}>{group.name}</Text>
      </View>

      {/* 가운데 영역: 남은 공간 전부 차지 */}
      <View style={styles.centerArea}>
        <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollBody}>
          <View style={styles.boardCard}>
            {posts.map((p) => (
              <View key={p.id} style={styles.postItem}>
                <View style={[styles.postIcon, { backgroundColor: p.color }]}>
                  <Text style={styles.postIconText}>{p.initial}</Text>
                </View>
                <Text style={styles.postText} numberOfLines={2}>
                  <Text style={styles.postAuthor}>{p.author}</Text>
                  <Text style={styles.postSep}> : </Text>
                  {p.text}
                </Text>
              </View>
            ))}
          </View>
        </ScrollView>
      </View>

      {/* 하단 고정: 입력창 + 탭 */}
      <View style={styles.bottomFixed}>
        <View style={styles.inputRow}>
          <View style={styles.meAvatar}>
            <Text style={styles.meAvatarText}>🙂</Text>
          </View>
          <Text style={styles.inputPlaceholder}>내용을 입력해주세요</Text>
          <TouchableOpacity style={styles.sendBtn}>
            <Icon name="paper-plane-outline" size={22} color="#000" />
          </TouchableOpacity>
        </View>

        <View style={styles.segment}>
          <TouchableOpacity
            style={styles.segBtn}
            onPress={() => navigation.replace("GroupDetailPage", { group })}
          >
            <Text style={styles.segText}>시간표</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.segBtn}
            onPress={() => navigation.replace("GroupMembersPage", { group })}
          >
            <Text style={styles.segText}>친구</Text>
          </TouchableOpacity>

          <View style={[styles.segBtn, styles.segBtnActive]}>
            <Text style={[styles.segText, styles.segTextActive]}>게시판</Text>
          </View>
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
  heroLink: {
    marginTop: 6,
    color: "#8A8A8A",
    fontSize: 13,
    textDecorationLine: "underline",
  },

  /* 가운데 영역 */
  centerArea: { flex: 1 }, // ← 히어로와 하단 사이 남은 공간 전부
  scroll: { flex: 1, marginTop: 30, },
  scrollBody: {
    paddingHorizontal: SIDE_PAD,
    flexGrow: 1,                 // 콘텐츠가 적어도 세로로 늘어남
    paddingBottom: 10,
  },

  /* 게시판 카드 */
  boardCard: {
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
    flex: 1,           // ← 게시글이 없어도 카드가 커짐
    minHeight: 240,    // ← 둥근 하단 모서리가 확실히 보이도록 기본 높이
    marginBottom: 16,  // 입력창 위에 살짝 숨쉬는 공간
  },
  postItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F3F3F3",
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginVertical: 7,
  },
  postIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  postIconText: { color: "#fff", fontWeight: "800" },
  postText: { flex: 1, color: "#333", fontSize: 14 },
  postAuthor: { fontWeight: "700", color: "#2d2d2d" },
  postSep: { color: "#777" },

  /* 하단 고정 */
  bottomFixed: {
    backgroundColor: "#fff",
    paddingVertical: 12,
    paddingHorizontal: SIDE_PAD,
  },

  // 입력창
  inputRow: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E5E8",
    backgroundColor: "#fff",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    marginBottom: 14,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  meAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
    backgroundColor: "#EFEFEF",
  },
  meAvatarText: { fontSize: 16 },
  inputPlaceholder: { flex: 1, color: "#9A9AA0", fontSize: 14 },
  sendBtn: { paddingHorizontal: 6, paddingVertical: 6 },

  // 하단 탭
  segment: {
    alignSelf: "center",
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
