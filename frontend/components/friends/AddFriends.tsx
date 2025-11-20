import React, { useMemo, useState, useEffect } from "react";
import {
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Alert
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons as Icon } from "@expo/vector-icons";

// API 불러오기
import type { Friend } from "../../api/types"; // friendId, nickname, profileImage 등
import { addFriend, fetchAddFriends } from "../../api/friendsApi";  // 친구 추가 API

// 스크린 너비 기준 비율 함수
const { width: SCREEN_W } = Dimensions.get("window");
const BASE = 393;
const s = (n: number) => (SCREEN_W / BASE) * n;

type Props = { navigation: any }; // navigation prop 타입 (임시로 any 사용)

export default function AddFriendsScreen({ navigation, route }: any) {
  const insets = useSafeAreaInsets();

  // 서버에서 가져온 친구 목록 상태
  const [candidates, setCandidates] = useState<Friend[]>([]);
  const [loading, setLoading] = useState(false);

  // 서버에서 검색 가능한 친구 목록 상태
  const [searchValue, setSearchValue] = useState("");
  const [selectedFriendIds, setSelectedFriendIds] = useState<number[]>([]);


  const sendFriendsRequest = async () => {

    if (loading) return;                  // 중복 제출 방지
    if (selectedFriendIds.length === 0) { // 선택 없을 때 가드
      Alert.alert("알림", "추가할 친구를 선택하세요.");
      return;
    } console.log("선택된 친구 ID들:", selectedFriendIds);

    try {
      setLoading(true);

      for (const id of selectedFriendIds) {
        const friend = candidates.find((f) => f.friendId === id);
        if (!friend) continue; // 혹시 리스트에서 못 찾으면 스킵
        await addFriend(friend.friendId, friend.nickname);
      }
      Alert.alert("성공", "친구가 되었습니다!");
      route?.params?.onRefresh?.();
      navigation.goBack(); // 친구 추가 후 이전 화면으로 돌아감
    } catch (e) {
      console.warn("친구 추가 요청 실패:", e);
      Alert.alert("오류", "친구 추가가 실패했습니다. 다시 시도해주세요.");
    } finally {
      setLoading(false);
    }
  }

  // 검색어 입력 시 서버에서 검색 실행
  useEffect(() => {
    const q = searchValue.trim();
    if (q === "") {
      setCandidates([]);
      return;
    }
    const load = async () => {
      try {
        setLoading(true);
        const list = await fetchAddFriends(q);
        console.log(" 검색 결과:", list.map(f => f.nickname));
        setCandidates(list);
      } catch (e) {
        console.warn("유저 검색 실패:", e);
        Alert.alert("오류", "유저 검색에 실패했습니다.");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [searchValue]);

  // 검색 결과 (검색어 없으면 섹션 숨김)
  const searchResults = useMemo(() => {
    const q = searchValue.trim().toLowerCase();
    if (!q) return [];
    return candidates.filter(
      (f) =>
        !selectedFriendIds.includes(f.friendId) && (  // 선택된 사람 제외
          f.nickname.toLowerCase().includes(q) ||
          f.nickname.toLowerCase().includes(q))
    );
  }, [searchValue, candidates, selectedFriendIds]); // selectedFriendIds도 deps에 포함

  const selectedFriends = useMemo(() => {
    if (selectedFriendIds.length === 0) return [];
    const map = new Set(selectedFriendIds);
    return candidates.filter((f) => map.has(f.friendId));
  }, [candidates, selectedFriendIds]);

  const toggleFriend = (id: number) => {
    setSelectedFriendIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const resetSelected = () => setSelectedFriendIds([]);

  return (
    <SafeAreaView style={styles.safe}>
      {/* 상단 헤더 */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={8}>
          <Icon name="chevron-back" size={26} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>친구 추가</Text>
        <View style={{ width: 26 }} />{/* right spacer */}
      </View>

      {/* 검색 박스 */}
      <View style={styles.searchBox}>
        <TextInput
          value={searchValue}
          onChangeText={setSearchValue}
          placeholder="닉네임 또는 이름 검색"
          placeholderTextColor="rgba(0,0,0,0.35)"
          style={styles.searchInput}
          returnKeyType="search"
        />
      </View>

      {/* 스크롤 영역 */}
      <ScrollView
        style={styles.scrollWrapper}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: s(100) }]} // 버튼에 가리지 않게 패딩
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* 검색 결과 */}
        {searchResults.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.cardTitle}>
              검색 결과 ({searchResults.length})
            </Text>
            <View style={styles.card}>
              {searchResults.map((f, idx) => {
                const isSelected = selectedFriendIds.includes(f.friendId);
                return (
                  <TouchableOpacity
                    key={f.friendId}
                    style={[
                      styles.row,
                      idx !== searchResults.length - 1 && styles.rowDivider,
                    ]}
                    onPress={() => toggleFriend(f.friendId)}
                    activeOpacity={0.85}
                  >
                    <View style={styles.rowLeft}>
                      <Text style={styles.friendName} numberOfLines={1}>
                        {f.nickname}
                      </Text>
                      <Text style={styles.friendMeta} numberOfLines={1}>
                        #{f.friendId}
                      </Text>
                    </View>
                    <View
                      style={[styles.checkbox, isSelected && styles.checkboxOn]}
                    />
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        {/* 선택된 친구 */}
        {selectedFriends.length > 0 && (
          <View style={styles.section}>
            <View style={styles.selectedHeader}>
              <Text style={styles.cardTitle}>
                선택된 친구 ({selectedFriends.length})
              </Text>
              <TouchableOpacity onPress={resetSelected}>
                <Text style={styles.resetText}>전체 해제</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.card}>
              {selectedFriends.map((f, idx) => {
                const isSelected = selectedFriendIds.includes(f.friendId);
                return (
                  <TouchableOpacity
                    key={f.friendId}
                    style={[
                      styles.row,
                      idx !== selectedFriends.length - 1 && styles.rowDivider,
                    ]}
                    onPress={() => toggleFriend(f.friendId)}
                    activeOpacity={0.85}
                  >
                    <View style={styles.rowLeft}>
                      <Text style={styles.friendName} numberOfLines={1}>
                        {f.nickname}
                      </Text>
                      <Text style={styles.friendMeta} numberOfLines={1}>
                        #{f.friendId}
                      </Text>
                    </View>
                    <View
                      style={[styles.checkbox, isSelected && styles.checkboxOn]}
                    />
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        {/* 초기 안내 */}
        {searchResults.length === 0 && selectedFriends.length === 0 && (
          <View style={styles.emptyInitial}>
            <Text style={styles.emptyText}>검색어를 입력해 친구를 찾아보세요.</Text>
          </View>
        )}
      </ScrollView>

      {/* 하단 고정 버튼 */}
      {selectedFriends.length > 0 && (
        <TouchableOpacity
          style={[
            styles.sendButton,
            { bottom: insets.bottom + s(16) }, // SafeArea 고려
          ]}
          activeOpacity={0.85}
          onPress={sendFriendsRequest}
        >
          <Text style={styles.sendButtonText}>친구 추가</Text>
        </TouchableOpacity>
      )}
    </SafeAreaView>
  );
}

// 스타일
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "white" },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderBottomWidth: 0,
    borderBottomColor: "#eee",
  },

  title: {
    marginTop: s(40),
    fontSize: 28,
    color: "#000",
    opacity: 0.66,
    textAlign: "center",
  },

  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: s(14),
    borderWidth: 1,
    borderColor: "#DADCE0",
    paddingHorizontal: s(12),
    height: s(40),
    backgroundColor: "#F2F2F2",
    marginTop: s(20),
    width: "90%",
    alignSelf: "center",
  },
  searchInput: { flex: 1, fontSize: 15, color: "#000", textAlign: "center" },

  scrollWrapper: {
    flex: 1,
    width: "100%",
  },
  scrollContent: {
    alignItems: "center",
  },

  section: {
    width: "100%",
    alignItems: "center",
    marginTop: s(12),
  },

  cardTitle: {
    width: "90%",
    fontSize: 14,
    fontWeight: "600",
    color: "#111",
    marginBottom: s(6),
    opacity: 0.8,
  },

  card: {
    width: "90%",
    backgroundColor: "#fff",
    borderRadius: s(16),
    paddingHorizontal: s(10),
    paddingVertical: s(6),
    borderWidth: 1,
    borderColor: "#E6E8EB",
    alignSelf: "center",
  },

  row: { flexDirection: "row", alignItems: "center", paddingVertical: s(10) },
  rowDivider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#E6E8EB",
  },
  rowLeft: { flex: 1, paddingRight: s(8) },
  friendName: { fontSize: 15, fontWeight: "600", color: "#222" },
  friendMeta: { marginTop: 2, fontSize: 12, color: "#6C6C6C" },

  checkbox: {
    width: s(22),
    height: s(22),
    borderRadius: 6,
    borderWidth: 2,
    borderColor: "#007AFF",
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxOn: { backgroundColor: "#007AFF", borderColor: "#007AFF" },

  emptyInitial: {
    marginTop: s(28),
    alignItems: "center",
  },
  emptyText: { color: "#9AA0A6", fontSize: 13 },

  selectedHeader: {
    width: "90%",
    alignSelf: "center",
    marginTop: s(8),
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingRight: s(16),
  },
  resetText: {
    marginRight: s(16),
    fontSize: 13,
    color: "#007AFF",
    fontWeight: "600",
  },

  sendButton: {
    position: "absolute",
    left: "20%",
    right: "20%",
    height: s(45),
    borderRadius: 999,
    backgroundColor: "#1677FF",
    alignItems: "center",
    justifyContent: "center",
  },
  sendButtonText: { color: "#fff", fontWeight: "600", fontSize: 15 },

  headerTitle: { fontSize: 18, fontWeight: "700", color: "#111" },
});