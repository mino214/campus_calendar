// GroupFix.tsx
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

type Group = {
  id?: number;
  name: string;
  initial?: string;
  color?: string;
  desc?: string;
};

type Props = {
  navigation: any;
  route: {
    params?: {
      group?: Group;
    };
  };
};

export default function GroupFix({ navigation, route }: Props) {
  const group: Group =
    route?.params?.group ?? ({
      name: "그룹 이름",
      initial: "G",
      color: "#4CC9A6",
      desc: "",
    } as Group);

  const [groupName, setGroupName] = useState(group.name || "");
  const [groupDesc, setGroupDesc] = useState(group.desc || "");

  const handleFinish = () => {
    // TODO: 서버로 수정 내용 전송 후, 이전 화면으로 결과 전달
    // 예) navigation.navigate("GroupMain", { updatedGroup: { ...group, name: groupName, desc: groupDesc } });
    navigation.goBack();
  };

  const handleChangeProfileImage = () => {
    // TODO: 이미지 선택 로직
    // 예) 이미지 피커 열기
  };

  const handleChangeProfileBg = () => {
    // TODO: 배경색/배경사진 변경 로직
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
          <Text style={styles.title}>그룹 수정</Text>

          {/* 프로필 영역 */}
          <View style={styles.profileArea}>
            <View
              style={[
                styles.profileCircle,
                { backgroundColor: group.color || "#D4F5EC" },
              ]}
            >
              <Text style={styles.profileInitial}>
                {(group.initial && group.initial[0]) || "G"}
              </Text>
            </View>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleChangeProfileImage}
            >
              <Text style={styles.profileActionText}>프로필 사진 변경</Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleChangeProfileBg}
            >
              <Text style={styles.profileActionText}>프로필 배경 변경</Text>
            </TouchableOpacity>
          </View>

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

          {/* finish 버튼 */}
          <TouchableOpacity
            activeOpacity={0.9}
            style={styles.finishButton}
            onPress={handleFinish}
          >
            <Text style={styles.finishText}>finish</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  /* 상단 back 영역 */
  backArea: {
    paddingTop: 12,
    paddingHorizontal: 32,
  },
  backButton: {
    paddingHorizontal: 22,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "#E5E5EA",
    alignSelf: "flex-start",
  },
  backText: {
    fontSize: 13,
    color: "#555555",
  },

  /* 컨텐츠 영역 */
  content: {
    flex: 1,
    alignItems: "center",
  },

  title: {
    fontSize: 28,
    lineHeight: 36,
    fontWeight: "500",
    color: "#333333",
    textAlign: "center",
    marginTop: 40,
    marginBottom: 24,
  },

  /* 프로필 카드 영역 */
  profileArea: {
    width: "100%",
    paddingVertical: 40,
    marginBottom: 32,
    backgroundColor: "#E9FCF7", // 연한 청록 배경
    alignItems: "center",
  },
  profileCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  profileInitial: {
    fontSize: 28,
    fontWeight: "700",
    color: "#ffffff",
  },
  profileActionText: {
    fontSize: 13,
    color: "#666666",
    marginTop: 4,
    textDecorationLine: "underline",
  },

  /* 그룹 이름 인풋 */
  inputBox: {
    width: "80%",
    height: 58,
    borderRadius: 18,
    backgroundColor: "#F5F5F7",
    justifyContent: "center",
    paddingHorizontal: 20,
    marginBottom: 18,
  },
  inputText: {
    fontSize: 15,
    color: "#333333",
  },

  /* 그룹 설명 인풋 */
  textAreaBox: {
    width: "80%",
    height: 150,
    borderRadius: 22,
    backgroundColor: "#F5F5F7",
    paddingHorizontal: 20,
    paddingVertical: 16,
    marginBottom: 40,
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  textAreaText: {
    fontSize: 15,
    color: "#333333",
  },

  /* finish 버튼 */
  finishButton: {
    width: 140,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#007AFF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 40,
  },
  finishText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#FFFFFF",
  },
});
