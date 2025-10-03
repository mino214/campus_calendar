import React, { useState } from "react";
import {
    Dimensions,
    FlatList,
    Pressable,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons as Icon } from "@expo/vector-icons";
import { Alert } from "react-native";

const { width: SCREEN_W } = Dimensions.get("window");
const BASE = 393;
const s = (n: number) => (SCREEN_W / BASE) * n;

// TODO : 삭제할때 알림 창 띄우기

type Friend = { id: string; name: string; color?: string };

const PALETTE = ["#22c55e", "#ef4444", "#f59e0b", "#a855f7", "#3b82f6", "#10b981", "#f97316"];
const initialOf = (name: string) => (name?.trim()?.[0] ?? "").toUpperCase();

type Props = { navigation: any };

export default function FriendsList({ navigation }: Props) {
    const insets = useSafeAreaInsets();

    // 임시 데이터(서버 연동 전)
    const [data, setData] = useState<Friend[]>([
        { id: "1", name: "RRR", color: "#22c55e" },
        { id: "2", name: "ABC", color: "#ef4444" },
        { id: "3", name: "노랑이", color: "#f59e0b" },
        { id: "4", name: "보라돌이", color: "#a855f7" },
        { id: "5", name: "파랑이", color: "#3b82f6" },
          { id: "6", name: "RRR", color: "#22c55e" },
        { id: "9", name: "ABC", color: "#ef4444" },
        { id: "10", name: "노랑이", color: "#f59e0b" },
        { id: "22", name: "보라돌이", color: "#a855f7" },
        { id: "51", name: "파랑이", color: "#3b82f6" },
    ]);

    // 항목 클릭 / 삭제 핸들러
    const onPressItem = (id: string) => {
        // TODO: 상세/프로필로 이동 등
        // navigation.navigate('FriendDetail', { id })
    };
    const onDelete = (id: string) => {
        setData(prev => prev.filter(f => f.id !== id));
    };

    return (
        <SafeAreaView style={styles.safe}>
            {/* 상단 헤더 */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={8}>
                    <Icon name="chevron-back" size={26} color="#000" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>친구 관리</Text>
                <View style={{ width: 26 }} />{/* right spacer */}
            </View>

            {/* 본문: 리스트 (탭바 높이만큼 패딩) */}
            <FlatList
                style={{ flex: 1 }}
                contentContainerStyle={{ padding: 12, paddingTop: 16, paddingBottom: insets.bottom + 64 }}
                data={data}
                keyExtractor={(item) => item.id}
                ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
                renderItem={({ item, index }) => {
                    const bg = item.color ?? PALETTE[index % PALETTE.length];
                    return (
                        <View style={styles.cardShadow}>
                            <Pressable
                                android_ripple={{ color: "#e5e7eb" }}
                                style={styles.card}
                                onPress={() => onPressItem(item.id)}
                            >
                                {/* 아바타 */}
                                <View style={[styles.avatar, { backgroundColor: bg }]}>
                                    <Text style={styles.avatarText}>{initialOf(item.name)}</Text>
                                </View>

                                {/* 이름 */}
                                <Text numberOfLines={1} style={styles.name}>{item.name}</Text>

                                {/* 삭제 */}
                                <Pressable
                                    hitSlop={8}
                                    onPress={() => onDelete(item.id)}
                                    style={({ pressed }) => [styles.deleteWrap, pressed && { opacity: 0.6 }]}
                                >
                                    <Text style={styles.deleteText}>삭제</Text>
                                </Pressable>
                            </Pressable>
                        </View>
                    );
                }}
            />

             {/* 친구 추가 버튼 */}
            <TouchableOpacity
                style={styles.AddFriendButton}
                activeOpacity={0.85}
                onPress={() => navigation.navigate("AddFriend")}
            >
                <Text style={styles.AddFriendsButtonText}>친구 추가</Text>
            </TouchableOpacity>


            {/* 하단 탭바 (항상 아래 고정) */}
            <View style={[styles.tabBar, { paddingBottom: insets.bottom || 8 }]}>
                <TouchableOpacity onPress={() => navigation.navigate("FriendsList")}>
                    <Icon name="people-outline" size={28} color="#000" />
                    <Text style={styles.tabBarText}>친구</Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => {/* navigation.navigate("Groups") */ }}>
                    <Icon name="person-add-outline" size={28} color="#000" />
                    <Text style={styles.tabBarText}>그룹</Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => navigation.navigate("MainPage")}>
                    <Icon name="home-outline" size={28} color="#000" />
                    <Text style={styles.tabBarText}>   홈</Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => navigation.navigate("TimetableScreen")}>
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
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 12,
        paddingVertical: 12,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: "#eee",
    },
    headerTitle: { fontSize: 18, fontWeight: "700", color: "#111" },

    tabBar: {
        marginTop: s(40),
        flexDirection: "row",
        justifyContent: "space-around",
        alignItems: "center",
        borderTopWidth: 1,
        borderColor: "#ddd",
        paddingVertical: 10,
        backgroundColor: "#fff",
    },
    tabBarText: { fontSize: 12, fontWeight: "500", color: "#000" },

    cardShadow: {
        borderRadius: 12,
        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 4 },
        elevation: 3,
        backgroundColor: "transparent",
    },
    card: {
        backgroundColor: "#F3F4F6",
        borderRadius: 12,
        paddingVertical: 12,
        paddingHorizontal: 12,
        flexDirection: "row",
        alignItems: "center",
    },
    avatar: {
        width: 32, height: 32, borderRadius: 8,
        alignItems: "center", justifyContent: "center",
        marginRight: 12,
    },
    avatarText: { color: "#fff", fontWeight: "700", fontSize: 14 },
    name: { flex: 1, fontSize: 15, color: "#111827", fontWeight: "600" },
    deleteWrap: { paddingVertical: 6, paddingHorizontal: 8 },
    deleteText: { fontSize: 13, color: "#9CA3AF", fontWeight: "600" },

   AddFriendButton: {
    marginTop: s(20),
    width: "50%",
    height: s(40),
    borderRadius: 999,
    backgroundColor: "#90EE90",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
  },
  AddFriendsButtonText: { color: "#fff", fontWeight: "600" },
});