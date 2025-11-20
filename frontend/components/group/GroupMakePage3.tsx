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

import { createGroup, addGroupMembers } from "../../api/groupApi";
import MainIcon from "../../assets/images/main-icon.png";

const { width: SCREEN_W } = Dimensions.get("window");
const s = (n: number) => (SCREEN_W / 393) * n;

export default function GroupMakePage3({ navigation, route }: any) {
  const { groupName, groupDesc, profileImage, selectedIds } = route.params;

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<boolean | null>(null);

  // ------------------------------------------
  // 🔥 최종 그룹 생성 실행
  // ------------------------------------------
  const handleCreateGroup = async () => {
    try {
      setLoading(true);

      // 1) 그룹 생성 요청
      const res = await createGroup(groupName, groupDesc, profileImage);
      const groupId = res.groupId ?? res.id;

      console.log("✔ 그룹 생성됨, groupId:", groupId);

      // 2) 선택된 멤버들 string → number 변환
      //const memberIds = (selectedIds ?? []).map((id: any) => Number(id));

      //console.log("✔ 추가할 멤버(숫자 변환됨):", memberIds);
      // selectedIds: (string[] | number[]) 라고 가정
      /*
       if (memberIds.some((n) => isNaN(n))) {
        console.warn("🚨 memberIds 숫자 변환 실패");
        } else if (memberIds.length > 0) {
        await addGroupMembers(groupId, memberIds);
        console.log("✔ 멤버 추가 완료");
        } 
      */

      const memberIds: number[] = (selectedIds ?? []).map((id: string | number) =>
        Number(id)
      );

      if (memberIds.some((n: number) => Number.isNaN(n))) {
        console.warn("🚨 memberIds 숫자 변환 실패", memberIds);
      } else if (memberIds.length > 0) {
        await addGroupMembers(groupId, memberIds);
        console.log("✔ 멤버 추가 완료");
      }

      setSuccess(true);
    } catch (error) {
      console.warn("❌ 그룹 생성 실패:", error);
      setSuccess(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.container}>
        {/* 일러스트 */}
        <View style={styles.heroArea}>
          <Image source={MainIcon} style={styles.hero} resizeMode="contain" />
        </View>

        {/* 메시지 */}
        <View style={styles.textArea}>
          {success === null && <Text style={styles.title}>그룹을 생성하시겠어요?</Text>}
          {success === true && <Text style={styles.title}>그룹이 생성되었어요!</Text>}
          {success === false && <Text style={styles.title}>생성에 실패했습니다 😢</Text>}
        </View>

        {/* 버튼 */}
        <View style={styles.bottomArea}>
          {loading ? (
            <ActivityIndicator size="large" color="#007AFF" />
          ) : success === null ? (
            <TouchableOpacity style={styles.finishButton} onPress={handleCreateGroup}>
              <Text style={styles.finishText}>완료</Text>
            </TouchableOpacity>
          ) : success === true ? (
            <TouchableOpacity
              style={styles.finishButton}
              onPress={() => navigation.reset({
                index: 0,
                routes: [{ name: "GroupMain" }],
              })}
            >
              <Text style={styles.finishText}>확인</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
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

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fff" },

  container: {
    flex: 1,
    alignItems: "center",
    paddingVertical: s(10),
  },

  heroArea: {
    marginTop: s(90),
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