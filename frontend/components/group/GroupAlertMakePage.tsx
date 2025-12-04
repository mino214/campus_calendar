import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
  ScrollView,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons as Icon } from "@expo/vector-icons";

// API
import { addNotice } from "../../api/AlarmApi";

const { width } = Dimensions.get("window");
const SIDE = 16;

export default function GroupAlertMakePage({ navigation, route }: any) {
  const groupId = route?.params?.groupId;         // ★ 가장 중요: groupId 받기
  const [content, setContent] = useState("");

  const onFinish = async () => {
    if (!groupId) {
      Alert.alert("오류", "groupId가 없습니다.");
      return;
    }

    try {
      await addNotice(groupId, content.trim());

      Alert.alert("성공", "공지사항이 등록되었습니다!");
      navigation.pop();

    } catch (e) {
      console.warn("공지 등록 실패:", e);
      Alert.alert("오류", "등록 중 문제가 발생했습니다.");
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.headerWrap}>
        <TouchableOpacity style={[styles.backBtn, {backgroundColor: 'white'}]} onPress={() => navigation.goBack()}>
          <Icon name="chevron-back" size={26} color="#000" />
        </TouchableOpacity>
        <View style={{ width: 64 }} />
      </View>

      <Text style={styles.title}>공지 작성</Text>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingHorizontal: SIDE, paddingBottom: 24 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* 입력 박스 */}
          <View style={styles.card}>
            <TextInput
              style={styles.textArea}
              placeholder="공지 내용을 작성해주세요"
              placeholderTextColor="#BDBDBD"
              multiline
              value={content}
              onChangeText={setContent}
              textAlignVertical="top"
            />
          </View>

          {/* finish 버튼 */}
          <TouchableOpacity
            style={[
              styles.finishBtn,
              content.trim().length === 0 && styles.finishBtnDisabled,
            ]}
            onPress={onFinish}
            disabled={content.trim().length === 0}
          >
            <Text style={styles.finishText}>finish</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const CARD_RADIUS = 22;

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#FFF" },

  headerWrap: {
    paddingHorizontal: SIDE,
    marginTop: 6,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  backBtn: {
    alignSelf: "flex-start",
    paddingHorizontal: 20,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "#adadad",
  },
  backText: { color: "#FFF", fontSize: 13 },

  title: {
    textAlign: "center",
    fontSize: 28,
    fontWeight: "600",
    color: "#111827",
    marginTop: 36,
    marginBottom: 18,
  },

  card: {
    borderRadius: CARD_RADIUS,
    backgroundColor: "#F7F7F7",
    borderWidth: 2,
    borderColor: "#DDDEE2",
    marginTop: 40,
    marginHorizontal: 12,
  },
  textArea: {
    minHeight: 250,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: "#111",
  },

  finishBtn: {
    alignSelf: "center",
    marginTop: 28,
    width: Math.min(width - SIDE * 1.2, 200),
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "#1677FF",
    alignItems: "center",
    justifyContent: "center",
  },
  finishBtnDisabled: {
    backgroundColor: "#B8D1FF",
  },
  finishText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});