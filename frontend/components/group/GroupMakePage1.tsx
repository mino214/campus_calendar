import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function GroupMakePage1({ navigation }: any) {
  const [groupName, setGroupName] = useState("");
  const [groupDesc, setGroupDesc] = useState("");

  const handleNext = () => {
    // TODO: 다음 스텝으로 이동
    // navigation.navigate("GroupCreateStep2", { groupName, groupDesc });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {/* 상단 back 버튼 */}
        <View style={styles.backArea}>
          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backText}>back</Text>
          </TouchableOpacity>
        </View>

        {/* 내용 영역 */}
        <View style={styles.content}>
          {/* 제목 */}
          <Text style={styles.title}>그룹 이름을{"\n"}알려주세요.</Text>

          {/* 그룹 이름 입력 */}
          <View style={styles.inputBox}>
            <TextInput
              value={groupName}
              onChangeText={setGroupName}
              placeholder="그룹 이름 입력"
              placeholderTextColor="#C9C9CC"
              style={styles.inputText}
            />
          </View>

          {/* 그룹 설명 입력 */}
          <View style={styles.textAreaBox}>
            <TextInput
              value={groupDesc}
              onChangeText={setGroupDesc}
              placeholder="그룹에 대해 알려주세요."
              placeholderTextColor="#C9C9CC"
              style={styles.textAreaText}
              multiline
              textAlignVertical="top"
            />
          </View>

          {/* next 버튼 */}
          <TouchableOpacity
            activeOpacity={0.9}
            style={styles.nextButton}
            onPress={() => navigation.navigate('GroupMakePage2')}
          >
            <Text style={styles.nextText}>next</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  // 전체 배경은 완전 흰색
  safe: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  // back 버튼 영역
  backArea: {
    paddingTop: 12,      // 상태바 아래 살짝
    paddingHorizontal: 32,
  },
  backButton: {
    paddingHorizontal: 22,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "#E5E5EA", // iOS 느낌 나는 연회색
    alignSelf: "flex-start",
  },
  backText: {
    fontSize: 13,
    color: "#555555",
  },

  // 실제 컨텐츠
  content: {
    flex: 1,
    alignItems: "center",
    paddingTop: 80,      // 제목 위치 위로 띄우기
  },

  title: {
    fontSize: 28,
    lineHeight: 36,
    fontWeight: "600",
    color: "#333333",
    textAlign: "center",
    marginBottom: 80,
    marginTop: 70,
  },

  // 첫 번째 인풋 (한 줄)
  inputBox: {
    width: "80%",
    height: 58,
    borderRadius: 18,
    backgroundColor: "#F5F5F7",
    justifyContent: "center",
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  inputText: {
    fontSize: 15,
    color: "#333333",
  },

  // 두 번째 인풋 (TextArea)
  textAreaBox: {
    width: "80%",
    height: 150,
    borderRadius: 22,
    backgroundColor: "#F5F5F7",
    paddingHorizontal: 20,
    paddingVertical: 16,
    marginBottom: 70,
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  textAreaText: {
    fontSize: 15,
    color: "#333333",
  },

  // 파란 next 버튼 (아래 중앙)
  nextButton: {
    width: 140,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#007AFF", // iOS 시스템 블루
    alignItems: "center",
    justifyContent: "center",
  },
  nextText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#FFFFFF",
  },
});
