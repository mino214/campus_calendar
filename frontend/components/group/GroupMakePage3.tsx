// GroupMakePage3.tsx
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  StatusBar,
  Dimensions,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// API
import { createGroup } from "../../api/groupApi";

// 일러스트 이미지
import MainIcon from "../../assets/images/main-icon.png";

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get("window");
const s = (n: number) => (SCREEN_W / 393) * n;

type Props = {
  navigation: any;
  route: any;
};

export default function GroupMakePage3({ navigation, route }: Props) {
  const { groupName, groupDesc, profileImage, selectedIds } = route.params;

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<boolean | null>(null); // null = 초기, true = 성공, false = 실패

  const handleCreateGroup = async () => {
    try {
      setLoading(true);

      const res = await createGroup(groupName, groupDesc, profileImage);

      // TODO: 만약 API에서 groupId 반환하면 여기에 save 가능

      console.log("그룹 생성 성공:", res);
      setSuccess(true);

    } catch (error) {
      console.warn("그룹 생성 실패:", error);
      setSuccess(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />

      {/* 🔥 back 버튼 없음! */}

      <View style={styles.container}>
        {/* ------------------- 일러스트 ------------------- */}
        <View style={styles.heroArea}>
          <Image
            source={MainIcon}
            style={styles.hero}
            resizeMode="contain"
          />
        </View>

        {/* ------------------- 메시지 ------------------- */}
        <View style={styles.textArea}>
          {success === null && (
            <Text style={styles.title}>그룹을 생성하시겠어요?</Text>
          )}
          {success === true && (
            <Text style={styles.title}>그룹이 생성되었어요!</Text>
          )}
          {success === false && (
            <Text style={styles.title}>생성에 실패했습니다 😢</Text>
          )}
        </View>

        {/* ------------------- 버튼 ------------------- */}
        <View style={styles.bottomArea}>
          {loading ? (
            <ActivityIndicator size="large" color="#007AFF" />
          ) : success === null ? (
            <TouchableOpacity
              activeOpacity={0.9}
              style={styles.finishButton}
              onPress={handleCreateGroup}
            >
              <Text style={styles.finishText}>완료</Text>
            </TouchableOpacity>
          ) : success === true ? (
            <TouchableOpacity
              activeOpacity={0.9}
              style={styles.finishButton}
              onPress={() => navigation.navigate("GroupMain")}
            >
              <Text style={styles.finishText}>확인</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              activeOpacity={0.9}
              style={[styles.finishButton, { backgroundColor: "#ff3b30" }]}
              onPress={handleCreateGroup}
            >
              <Text style={styles.finishText}>다시 시도</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

/* -------------------- 스타일 -------------------- */
const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  container: {
    flex: 1,
    alignItems: "center",
    paddingVertical: s(10),
  },
  heroArea: {
    marginTop: s(90),
    justifyContent: "center",
    alignItems: "center",
  },
  hero: {
    width: SCREEN_W * 0.72,
    height: SCREEN_W * 0.72,
  },
  textArea: {
    marginTop: s(30),
    paddingHorizontal: s(20),
  },
  title: {
    fontSize: s(32),
    fontWeight: "300",
    color: "#333",
    textAlign: "center",
  },
  bottomArea: {
    marginTop: s(140),
  },
  finishButton: {
    width: 150,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#007AFF",
    alignItems: "center",
    justifyContent: "center",
  },
  finishText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },
});