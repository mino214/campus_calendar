// src/group/GroupBoardPage.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons as Icon } from "@expo/vector-icons";

import { fetchComments, createComment } from "../../api/groupApi";
import type { GroupComment } from "../../api/types";

const { width } = Dimensions.get("window");
const SIDE_PAD = 16;

export default function GroupBoardPage({ route, navigation }: any) {
  const group =
    route?.params?.group;

  const [comments, setComments] = useState<GroupComment[]>([]);
  const [loading, setLoading] = useState(false);
  const [input, setInput] = useState("");

  const loadComments = async () => {
    try {
      setLoading(true);
      const result = await fetchComments(group.groupId);
      setComments(result);
    } catch (e) {
      console.warn("댓글 불러오기 실패", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComments();
  }, []);


  // 댓글 작성

  const handleSend = async () => {
    if (!input.trim()) return;

    try {
      await createComment(group.groupId, input.trim());
      setInput("");
      loadComments(); // 새로고침
    } catch (e) {
      console.warn("댓글 작성 실패", e);
    }
  };

  // 첫 글자 색깔칩
  const getColor = (name: string) => {
    const colors = ["#4CC9A6", "#F26B6B", "#F2C64D", "#B388FF", "#6DA8FF"];
    let idx = (name.charCodeAt(0) + name.length) % colors.length;
    return colors[idx];
  };

  const getInitial = (text: string) => text.trim().charAt(0).toUpperCase();

  return (
    <SafeAreaView style={styles.safe}>
      {/* 히어로 */}
      <View style={styles.hero}>
        {group.profileImage ? (
          <Image source={{ uri: group.profileImage }} style={styles.avatarImgBig} />
        ) : (
          <View style={styles.avatarBig}>
            <Text style={styles.avatarBigText}>{getInitial(group.groupName)}</Text>
          </View>
        )}
        <Text style={styles.heroTitle}>{group.groupName}</Text>
      </View>

      {/* 댓글 영역 */}
      <View style={styles.centerArea}>
        <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollBody}>
          <View style={styles.boardCard}>
            {comments.map((c) => (
              <View key={c.id} style={styles.postItem}>
                <View
                  style={[styles.postIcon, { backgroundColor: getColor(c.userName) }]}
                >
                  <Text style={styles.postIconText}>{getInitial(c.userName)}</Text>
                </View>

                <Text style={styles.postText}>
                  <Text style={styles.postAuthor}>{c.userName}</Text>
                  <Text style={styles.postSep}> : </Text>
                  {c.content}
                </Text>
              </View>
            ))}

            {comments.length === 0 && !loading && (
              <Text style={{ textAlign: "center", padding: 20, color: "#777" }}>
                아직 댓글이 없습니다.
              </Text>
            )}
          </View>
        </ScrollView>
      </View>

      {/* 하단 입력창 */}
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={80}
      >
        <View style={styles.bottomFixed}>
          <View style={styles.inputRow}>
            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder="내용을 입력해주세요"
              style={styles.input}
              placeholderTextColor="#9A9AA0"
            />

            <TouchableOpacity style={styles.sendBtn} onPress={handleSend}>
              <Icon name="paper-plane-outline" size={22} color="#3182F6" />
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
              <Text style={styles.segText}>멤버</Text>
            </TouchableOpacity>

            <View style={[styles.segBtn, styles.segBtnActive]}>
              <Text style={[styles.segText, styles.segTextActive]}>게시판</Text>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fff" },
  
  avatarImgBig: {
    width: 110,
    height: 110,
    borderRadius: 55,
    marginBottom: 10,
  },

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

  centerArea: { flex: 1 },
  scroll: { flex: 1, marginTop: 30 },
  scrollBody: { paddingHorizontal: SIDE_PAD, paddingBottom: 20 },

  boardCard: {
    backgroundColor: "#fff",
    borderRadius: 18,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "#eee",
    minHeight: 200,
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

  bottomFixed: {
    backgroundColor: "#fff",
    paddingVertical: 12,
    paddingHorizontal: SIDE_PAD,
  },
  inputRow: {
    height: 46,
    borderRadius: 10,
    backgroundColor: "#F8F9FB",
    borderWidth: 1,
    borderColor: "#E2E3E6",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    marginBottom: 10,
  },
  input: { flex: 1, fontSize: 14, color: "#000" },

  sendBtn: { paddingHorizontal: 6, paddingVertical: 6 },

  segment: {
    alignSelf: "center",
    flexDirection: "row",
    backgroundColor: "#F1F2F5",
    padding: 6,
    borderRadius: 24,
    alignItems: "center",
  },
  segBtn: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 18 },
  segBtnActive: { backgroundColor: "#3182F6" },
  segText: { color: "#333", fontSize: 13 },
  segTextActive: { color: "#fff", fontWeight: "700" },
});