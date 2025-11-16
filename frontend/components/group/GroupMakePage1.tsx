import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Image,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons as Icon } from '@expo/vector-icons';

export default function GroupMakePage1({ navigation }: any) {
  const [groupName, setGroupName] = useState("");
  const [groupDesc, setGroupDesc] = useState("");
  const [profileImage, setProfileImage] = useState<string | null>(null);


  const pickImage = async () => {
    const result: any = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],   
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled) {
      setProfileImage(result.assets[0].uri);
    }
  };

  const handleNext = () => {
    if (groupName.trim() === "") {
      alert("그룹 이름을 입력해주세요.");
      return;
    }

    navigation.navigate("GroupMakePage2", {
      groupName,
      groupDesc,
      profileImage, // 다음 단계에 이미지 전달
    });
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {/* 상단 헤더 */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={8}>
            <Icon name="chevron-back" size={26} color="#000" />
          </TouchableOpacity>
          <View style={{ width: 26 }} />
        </View>

        {/* 내용 영역 */}
        <ScrollView contentContainerStyle={{ alignItems: "center", paddingBottom: 40 }}>

          {/* 제목 */}
          <Text style={styles.title}>그룹 정보를{"\n"}입력해주세요.</Text>

          {/* ☑ 프로필 이미지 */}
          <TouchableOpacity style={styles.imageWrapper} onPress={pickImage}>
            {profileImage ? (
              <Image source={{ uri: profileImage }} style={styles.image} />
            ) : (
              <View style={styles.imagePlaceholder}>
                <Icon name="camera-outline" size={32} color="#999" />
                <Text style={styles.imageText}>이미지 추가</Text>
              </View>
            )}
          </TouchableOpacity>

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
              placeholder="그룹에 대해 알려주세요."
              placeholderTextColor="#C9C9CC"
              style={styles.textAreaText}
              multiline
              textAlignVertical="top"
            />
          </View>

          {/* NEXT 버튼 */}
          <TouchableOpacity
            activeOpacity={0.9}
            style={styles.nextButton}
            onPress={() =>  handleNext()} >
            <Text style={styles.nextText}>next</Text>
          </TouchableOpacity>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#FFFFFF" },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#eee",
  },

  title: {
    fontSize: 28,
    lineHeight: 36,
    fontWeight: "600",
    color: "#333",
    textAlign: "center",
    marginTop: 40,
    marginBottom: 40,
  },

  // 📸 이미지 선택 박스
  imageWrapper: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#F5F5F7",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 40,
    overflow: "hidden",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  imagePlaceholder: {
    justifyContent: "center",
    alignItems: "center",
  },
  imageText: {
    marginTop: 6,
    fontSize: 12,
    color: "#777",
  },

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
    color: "#333",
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
    color: "#333",
  },

  nextButton: {
    width: 140,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#007AFF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 40,
  },
  nextText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#FFFFFF",
  },
});