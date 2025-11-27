// components/personal/MyPage.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons as Icon } from "@expo/vector-icons";

// ✅ userApi에서만 가져다 쓰기 (axiosInstance 직접 사용 X)
import {
  fetchCurrentUser,
  logout,
  deleteMe,
} from "../../api/userApi";
import type { MeUser } from "../../api/types";

export default function MyPage({ navigation }: any) {
  const [me, setMe] = useState<MeUser | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadMe();
  }, []);

  // 내 정보 불러오기
  const loadMe = async () => {
    try {
      setLoading(true);
      const user = await fetchCurrentUser();   // ✅ userApi 한 번만 호출
      setMe(user);
    } catch (e) {
      console.warn("내 정보 불러오기 실패", e);
      Alert.alert("API 오류", "내 정보를 불러오지 못했습니다.");
    } finally {
      setLoading(false);
    }
  };

  // 로그아웃 실제 실행
  const doLogout = async () => {
    try {
      await logout();                          // ✅ userApi의 logout 사용

      // TODO: AsyncStorage 등에서 토큰을 지우고 싶으면 여기서 제거
      // await AsyncStorage.removeItem("accessToken");

      // ✅ 실제 네비게이터에 등록된 로그인 스크린 이름으로 맞추기
      navigation.reset({
        index: 0,
        routes: [{ name: "LoginScreen" }],     // "Login" 이 아니라 네가 쓰는 이름
      });
    } catch (e) {
      console.warn("로그아웃 실패", e);
      Alert.alert("API 오류", "로그아웃에 실패했습니다.");
    }
  };

  const handleLogoutPress = () => {
    Alert.alert("로그아웃", "정말 로그아웃 하시겠습니까?", [
      { text: "취소", style: "cancel" },
      { text: "로그아웃", style: "destructive", onPress: doLogout },
    ]);
  };

  // 계정 탈퇴 실제 실행
  const doDeleteAccount = async () => {
    try {
      await deleteMe();                         // ✅ userApi의 deleteMe 사용

      Alert.alert("완료", "계정이 탈퇴되었습니다.", [
        {
          text: "확인",
          onPress: () =>
            navigation.reset({
              index: 0,
              routes: [{ name: "LoginScreen" }], // 여기도 로그인 스크린 이름 맞추기
            }),
        },
      ]);
    } catch (e) {
      console.warn("계정 탈퇴 실패", e);
      Alert.alert("API 오류", "계정 탈퇴에 실패했습니다.");
    }
  };

  const handleDeleteAccountPress = () => {
    Alert.alert(
      "계정 탈퇴",
      "정말로 계정을 탈퇴하시겠습니까?\n이 작업은 되돌릴 수 없습니다.",
      [
        { text: "취소", style: "cancel" },
        { text: "탈퇴", style: "destructive", onPress: doDeleteAccount },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* 상단 헤더 */}
      <View style={styles.headerWrapper}>
        <TouchableOpacity
          style={styles.backChip}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backChipText}>back</Text>
        </TouchableOpacity>

        <View style={styles.titleWrapper}>
          <Text style={styles.title}>내정보</Text>
        </View>
      </View>

      {/* 내용 */}
      <ScrollView contentContainerStyle={styles.contentContainer}>
        {/* 이름 / 이메일 영역 */}
        <View style={styles.infoBox}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>이름</Text>
            <Text style={styles.infoValue}>
              {me?.nickname || (loading ? "" : "-")}
            </Text>
          </View>
          <View style={styles.separator} />

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>이메일</Text>
            <Text style={styles.infoValue}>
              {me?.email || (loading ? "" : "-")}
            </Text>
          </View>
          <View style={styles.separator} />
        </View>

        {/* 로딩 인디케이터 */}
        {loading && (
          <ActivityIndicator
            size="small"
            color="#777"
            style={{ marginTop: 20 }}
          />
        )}

        {/* 계정 섹션 */}
        <View style={styles.accountSection}>
          <Text style={styles.sectionTitle}>계정</Text>

          <TouchableOpacity
            style={styles.actionRow}
            onPress={handleLogoutPress}
          >
            <Text style={styles.actionText}>로그아웃</Text>
            <Icon name="chevron-forward" size={20} color="#000" />
          </TouchableOpacity>
          <View style={styles.separator} />

          <TouchableOpacity
            style={styles.actionRow}
            onPress={handleDeleteAccountPress}
          >
            <Text style={styles.actionText}>계정 탈퇴</Text>
            <Icon name="chevron-forward" size={20} color="#000" />
          </TouchableOpacity>
          <View style={styles.separator} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#ffffff",
  },

  /* ---------- 헤더 ---------- */
  headerWrapper: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  backChip: {
    alignSelf: "flex-start",
    paddingHorizontal: 18,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "#D9D9D9",
  },
  backChipText: {
    color: "#ffffff",
    fontSize: 14,
  },
  titleWrapper: {
    marginTop: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "500",
    color: "#000",
  },

  /* ---------- 내용 ---------- */
  contentContainer: {
    paddingTop: 40,
    paddingHorizontal: 20,
    paddingBottom: 40,
  },

  infoBox: {
    backgroundColor: "#ffffff",
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 18,
  },
  infoLabel: {
    fontSize: 16,
    color: "#777777",
  },
  infoValue: {
    fontSize: 16,
    color: "#555555",
  },
  separator: {
    height: 1,
    backgroundColor: "#eeeeee",
  },

  accountSection: {
    marginTop: 80,
  },
  sectionTitle: {
    fontSize: 13,
    color: "#999999",
    marginBottom: 16,
  },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 18,
  },
  actionText: {
    fontSize: 16,
    color: "#444444",
  },
});
