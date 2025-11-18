import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Image,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";
import { Ionicons as Icon } from "@expo/vector-icons";

import { updateGroup } from "../../api/groupApi";

// 타입 정의
type Group = {
  groupId: number;
  groupName: string;
  profileImage?: string | null;
  description?: string | null;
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
  const group = route?.params?.group;

  if (!group) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text>잘못된 접근입니다.</Text>
      </SafeAreaView>
    );
  }

  const [groupName, setGroupName] = useState(group.groupName);
  const [groupDesc, setGroupDesc] = useState(group.description ?? "");
  const [profileImage, setProfileImage] = useState<string | null>(
    group.profileImage ?? null
  );

  /** 이미지 선택 */
  const pickImage = async () => {
    const result: any = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled) {
      setProfileImage(result.assets[0].uri);
    }
  };

  /** 그룹 수정 */
  const handleFinish = async () => {
    try {
      await updateGroup(
        group.groupId,
        groupName,
        groupDesc,
        profileImage ?? null
      );

      Alert.alert("수정 완료", "그룹 정보가 수정되었습니다!", [
        {
          text: "확인",
          onPress: () => navigation.reset({
            index: 0,
            routes: [{ name: "GroupMain" }],
          }),
        },
      ]);
    } catch (e) {
      console.warn("그룹 수정 실패", e);
      Alert.alert("오류", "그룹 수정 중 문제가 발생했습니다.");
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {/* 상단 header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={8}>
            <Icon name="chevron-back" size={26} color="#000" />
          </TouchableOpacity>
          <View style={{ width: 26 }} />
        </View>

        {/* 내용 */}
        <View style={styles.content}>
          <Text style={styles.title}>그룹 수정</Text>

          {/* 프로필 이미지 */}
          <View style={styles.profileArea}>
            <TouchableOpacity onPress={pickImage} activeOpacity={0.8}>
              {profileImage ? (
                <Image source={{ uri: profileImage }} style={styles.profileImg} />
              ) : (
                <View style={styles.profileCircle}>
                  <Text style={styles.profileInitial}>
                    {groupName.trim()[0]?.toUpperCase() ?? "G"}
                  </Text>
                </View>
              )}
            </TouchableOpacity>

            <TouchableOpacity onPress={pickImage} activeOpacity={0.8}>
              <Text style={styles.profileActionText}>프로필 사진 변경</Text>
            </TouchableOpacity>
          </View>

          {/* 그룹 이름 */}
          <View style={styles.inputBox}>
            <TextInput
              value={groupName}
              onChangeText={setGroupName}
              placeholder="그룹 이름 입력"
              placeholderTextColor="#C9C9CC"
              style={styles.inputText}
            />
          </View>

          {/* 그룹 설명 */}
          <View style={styles.textAreaBox}>
            <TextInput
              value={groupDesc}
              onChangeText={setGroupDesc}
              placeholder="그룹 설명 입력"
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

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 12,
  },

  content: {
    flex: 1,
    alignItems: "center",
  },

  title: {
    fontSize: 28,
    marginTop: 40,
    marginBottom: 24,
    color: "#333333",
    fontWeight: "500",
  },

  profileArea: {
    width: "100%",
    paddingVertical: 35,
    alignItems: "center",
  },

  profileImg: {
    width: 96,
    height: 96,
    borderRadius: 48,
    marginBottom: 8,
  },

  profileCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: "#a855f7",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },

  profileInitial: {
    color: "#fff",
    fontSize: 32,
    fontWeight: "700",
  },

  profileActionText: {
    fontSize: 13,
    color: "#666",
    textDecorationLine: "underline",
  },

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
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },
});