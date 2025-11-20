import React, { useEffect, useState } from "react";
import {
  Dimensions, FlatList, Pressable, StyleSheet, Text,
  TouchableOpacity, View, Alert
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons as Icon } from "@expo/vector-icons";

// API 불러오기
import { fetchFriends, deleteFriend } from "../../api/friendsApi"; 
import type { Friend } from "../../api/types"; // friendId, nickname, profileImage 등

const { width: SCREEN_W } = Dimensions.get("window");
const s = (n: number) => (SCREEN_W / 393) * n;

const PALETTE = ["#22c55e", "#ef4444", "#f59e0b", "#a855f7", "#3b82f6", "#10b981", "#f97316"];
const initialOf = (name: string) => (name?.trim()?.[0] ?? "").toUpperCase();

type Props = { navigation: any };
export default function FriendsList({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  // 서버에서 가져온 친구 목록 상태
  const [data, setData] = useState<Friend[]>([]);
  const [loading, setLoading] = useState(false);

   const loadFriends = async () => {
    try {
      setLoading(true);
      const friends = await fetchFriends();
      setData(friends);
    } catch (e) {
      console.warn("친구 목록 불러오기 실패", e);
    } finally {
      setLoading(false);
    }
  };

  // 처음 마운트될 때 친구 목록 불러오기
   useEffect(() => {
    loadFriends();
  }, []);


  const onPressItem = (id: number, nickname : String) => {
    navigation.navigate("FriendTimetableScreen", { id, nickname});
  };

  // 삭제 확인 후 삭제
  const onDelete = (id: number) => {
    Alert.alert("삭제", "정말로 삭제하시겠습니까?", [
      { text: "취소", style: "cancel" },
      {
        text: "삭제",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteFriend(id);          // 서버 삭제(모킹이면 생략 가능)
            setData(prev => prev.filter(f => f.friendId !== id)); // 로컬 상태 반영
          } catch (e) {
            Alert.alert("오류", "삭제에 실패했습니다.");
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* 헤더 */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={8}>
          <Icon name="chevron-back" size={26} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>친구 관리</Text>
        <View style={{ width: 26 }} />
      </View>

      {/* 리스트 */}
      <FlatList
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 12, paddingTop: 16, paddingBottom: insets.bottom + 64 }}
        data={data}
        refreshing={loading}
        onRefresh={async () => {
          setLoading(true);
          try { setData(await fetchFriends()); }
          finally { setLoading(false); }
        }}
        keyExtractor={(item) => String(item.friendId)}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        renderItem={({ item, index }) => {
          const bg = PALETTE[index % PALETTE.length];
          const displayName = item.nickname ?? `USER_${item.friendId}`;
          return (
            <View style={styles.cardShadow}>
              <Pressable
                android_ripple={{ color: "#e5e7eb" }}
                style={styles.card}
                onPress={() => onPressItem(item.friendId, item.nickname)}
              >
                {/* 아바타 */}
                <View style={[styles.avatar, { backgroundColor: bg }]}>
                  <Text style={styles.avatarText}>{initialOf(displayName)}</Text>
                </View>

                {/* 이름 */}
                <Text numberOfLines={1} style={styles.name}>{displayName + "#" + item.friendId}</Text>

                {/* 삭제 */}
                <Pressable
                  hitSlop={8}
                  onPress={() => onDelete(item.friendId)}
                  style={({ pressed }) => [styles.deleteWrap, pressed && { opacity: 0.6 }]}
                >
                  <Text style={styles.deleteText}>삭제</Text>
                </Pressable>
              </Pressable>
            </View>
          );
        }}
        ListEmptyComponent={!loading ? (
          <View style={{ padding: 24, alignItems: "center" }}>
            <Text style={{ color: "#777" }}>친구가 없습니다.</Text>
          </View>
        ) : null}
      />

      {/* 친구 추가 버튼 */}
      <TouchableOpacity
        style={styles.AddFriendButton}
        activeOpacity={0.85}
        onPress={() => navigation.navigate("AddFriend", { onRefresh: loadFriends,})}
      >
        <Text style={styles.AddFriendsButtonText}>친구 추가</Text>
      </TouchableOpacity>

      {/* 탭바 */}
      <View style={[styles.tabBar, { paddingBottom: insets.bottom || 8 }]}>
        <TouchableOpacity onPress={() => navigation.navigate("FriendsList")}>
          <Icon name="people-outline" size={28} color="#000" />
          <Text style={styles.tabBarText}>친구</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate("GroupMain")}>
          <Icon name="person-add-outline" size={28} color="#000" />
          <Text style={styles.tabBarText}>그룹</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate("MainPage")}>
          <Icon name="home-outline" size={28} color="#000" />
          <Text style={styles.tabBarText}>   홈</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate("TimetableContainer")}>
          <Icon name="calendar-outline" size={28} color="#000" />
          <Text style={styles.tabBarText}>내시간표</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate("MainAlert")}>
          <Icon name="menu-outline" size={28} color="#000" />
          <Text style={styles.tabBarText}>더보기</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fff" },
  header: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingHorizontal: 12, paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: "#eee",
  },
  headerTitle: { fontSize: 18, fontWeight: "700", color: "#111" },
  tabBar: {
    marginTop: s(20), flexDirection: "row", justifyContent: "space-around",
    alignItems: "center", borderTopWidth: 1, borderColor: "#ddd", paddingVertical: 10, backgroundColor: "#fff",
  },
  tabBarText: { fontSize: 12, fontWeight: "500", color: "#000" },
  cardShadow: {
    borderRadius: 12, shadowColor: "#000", shadowOpacity: 0.08, shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 }, elevation: 3, backgroundColor: "transparent",
  },
  card: {
    backgroundColor: "#F3F4F6", borderRadius: 12, paddingVertical: 12, paddingHorizontal: 12,
    flexDirection: "row", alignItems: "center",
  },
  avatar: { width: 32, height: 32, borderRadius: 8, alignItems: "center", justifyContent: "center", marginRight: 12 },
  avatarText: { color: "#fff", fontWeight: "700", fontSize: 14 },
  name: { flex: 1, fontSize: 15, color: "#111827", fontWeight: "600" },
  deleteWrap: { paddingVertical: 6, paddingHorizontal: 8 },
  deleteText: { fontSize: 13, color: "#9CA3AF", fontWeight: "600" },
  AddFriendButton: {
    marginTop: s(20), width: "50%", height: s(40), borderRadius: 999,
    backgroundColor: "#90EE90", alignItems: "center", justifyContent: "center", alignSelf: "center",
  },
  AddFriendsButtonText: { color: "#fff", fontWeight: "600" },
});