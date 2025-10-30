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
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");
const SIDE = 16;

export default function GroupAlertMakePage({ navigation }: { navigation: any }) {
  const [content, setContent] = useState("");

  const onFinish = () => {
    // TODO: 서버 전송 로직 추가
    // ex) await api.createNotice({ content })
    navigation.replace("GroupAlertPage");
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.headerWrap}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>back</Text>
        </TouchableOpacity>
        <View style={{ width: 64 }} />
      </View>

      <Text style={styles.title}>공지 작성</Text>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={12}
      >
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingHorizontal: SIDE, paddingBottom: 24 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* 큰 입력 박스 */}
          <View style={styles.card}>
            <TextInput
              style={styles.textArea}
              placeholder="공지 내용을 작성해주세요"
              placeholderTextColor="#BDBDBD"
              multiline
              value={content}
              onChangeText={setContent}
              textAlignVertical="top"
              returnKeyType="done"
            />
          </View>

          {/* finish 버튼 */}
          <TouchableOpacity
            style={[styles.finishBtn, content.trim().length === 0 && styles.finishBtnDisabled]}
            activeOpacity={0.85}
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
    padding: 0,
    overflow: "hidden",
    marginTop: 40,
    marginBottom: 40,
    marginLeft: 12,
    marginRight: 12,
  },
  textArea: {
    minHeight: 250,
    maxHeight: 400,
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
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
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
