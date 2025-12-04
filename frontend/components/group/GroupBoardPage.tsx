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
  Alert
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons as Icon } from "@expo/vector-icons";

import {
  fetchComments,
  createComment,
  updateComment,
  deleteComment,
} from "../../api/groupApi";
import { fetchCurrentUser } from "../../api/userApi";
import type { GroupComment } from "../../api/types";

const SIDE_PAD = 16;

export default function GroupBoardPage({ route, navigation }: any) {
  const group = route?.params?.group;

  const [comments, setComments] = useState<GroupComment[]>([]);
  const [loading, setLoading] = useState(false);
  const [input, setInput] = useState("");

  // 로그인 유저 ID
  const [myId, setMyId] = useState<number | null>(null);

  // 수정 상태
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingText, setEditingText] = useState("");

  useEffect(() => {
    const loadMyInfo = async () => {
      try {
        const me = await fetchCurrentUser();
        setMyId(me.userId);
      } catch (e) {
        console.warn("내 정보 불러오기 실패", e);
      }
    };
    loadMyInfo();
  }, []);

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
      loadComments();
    } catch (e) {
      console.warn("댓글 작성 실패", e);
    }
  };

  // 댓글 수정 완료
  const handleCommentsUpdate = async () => {
    if (!editingId) return;

    try {
      await updateComment(group.groupId, editingId, editingText);
      setEditingId(null);
      setEditingText("");
      loadComments();
    } catch (e) {
      console.warn("댓글 수정 실패", e);
    }
  };

  // 댓글 삭제
  const handleCommentsDelete = (id: number) => {
    Alert.alert(
      "댓글 삭제",
      "정말 삭제하시겠습니까?",
      [
        { text: "취소", style: "cancel" },
        {
          text: "삭제",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteComment(group.groupId, id);
              loadComments();
            } catch (e) {
              console.warn("댓글 삭제 실패", e);
            }
          },
        },
      ]
    );
  };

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

                {/* 아이콘 */}
                <View
                  style={[styles.postIcon, { backgroundColor: getColor(c.userName) }]}
                >
                  <Text style={styles.postIconText}>{getInitial(c.userName)}</Text>
                </View>

                {/* 댓글 내용 */}
                <View style={{ flex: 1 }}>
                  {editingId === c.id ? (
                    <>
                      <Text style={styles.postAuthor}>{c.userName}</Text>
                      <TextInput
                        value={editingText}
                        onChangeText={setEditingText}
                        style={styles.editInput}
                        multiline
                      />

                      <View style={styles.editButtons}>
                        <TouchableOpacity
                          onPress={handleCommentsUpdate}
                          style={[styles.btnSmall, { backgroundColor: "#3182F6" }]}
                        >
                          <Text style={{ color: "#fff" }}>완료</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          onPress={() => setEditingId(null)}
                          style={[styles.btnSmall, { backgroundColor: "#ccc" }]}
                        >
                          <Text>취소</Text>
                        </TouchableOpacity>
                      </View>
                    </>
                  ) : (
                    <Text style={styles.postText}>
                      <Text style={styles.postAuthor}>{c.userName}</Text>
                      <Text style={styles.postSep}> : </Text>
                      {c.content}
                    </Text>
                  )}
                </View>

                {/* 수정 삭제 버튼 */}
                {c.userId === myId && editingId !== c.id && (
                  <View style={styles.actionCol}>
                    <TouchableOpacity
                      onPress={() => {
                        setEditingId(c.id);
                        setEditingText(c.content);
                      }}
                      style={styles.actionBtn}
                    >
                      <Icon name="pencil" size={18} color="#666" />
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => handleCommentsDelete(c.id)}
                      style={styles.actionBtn}
                    >
                      <Icon name="trash-outline" size={18} color="#ff4444" />
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            ))}
          </View>
        </ScrollView>
      </View>

      {/* 입력창 */}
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
 hero: {
    backgroundColor: "#E5FBF3",
    alignItems: "center",
    paddingVertical: 20,
    marginTop: 10,
  },
  avatarImgBig: {
    width: 110,
    height: 110,
    borderRadius: 55,
    marginBottom: 10,
  },
  avatarBig: {
    width: 112,
    height: 112,
    borderRadius: 56,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#AAA",
    marginBottom: 10,
  },
  avatarBigText: { color: "#fff", fontWeight: "800", fontSize: 46 },
  heroTitle: { fontSize: 20, color: "#111", fontWeight: "600" },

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
    alignItems: "flex-start",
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

  postText: { flex: 1, fontSize: 14, color: "#333" },
  postAuthor: { fontWeight: "700", color: "#2d2d2d" },
  postSep: { color: "#777" },

  actionCol: {
    flexDirection: "row",
    marginLeft: 6,
  },
  actionBtn: {
    padding: 6,
  },

  editInput: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 6,
    borderRadius: 6,
    marginTop: 4,
    marginBottom: 6,
  },

  editButtons: {
    flexDirection: "row",
    gap: 10,
  },

  btnSmall: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },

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
  },
  segBtn: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 18 },
  segBtnActive: { backgroundColor: "#3182F6" },
  segText: { color: "#333", fontSize: 13 },
  segTextActive: { color: "#fff", fontWeight: "700" },
});