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

import type { Friend, GroupMember } from "../../api/types";
import { addGroupMembers } from "../../api/groupApi";
import { fetchFriends } from "../../api/friendsApi";
import GroupMembersPage from "./GroupMembersPage";

const { width: SCREEN_W } = Dimensions.get("window");
const BASE = 393;
const s = (n: number) => (SCREEN_W / BASE) * n;

export default function GroupAddFriends({ navigation, route }: any) {

    const groupMembers: GroupMember[] = route?.params?.groupMembers ?? [];
    const groupId = route?.params?.groupId;

    // groupMembers = [{ id: 3, nickname: '홍길동' }]
    const groupMemberIds = useMemo(
        () => groupMembers.map(m => m.id),
        [groupMembers]
    );

    const insets = useSafeAreaInsets();

    const [candidates, setCandidates] = useState<Friend[]>([]);
    const [loading, setLoading] = useState(false);

    const [searchValue, setSearchValue] = useState("");
    const [selectedFriendIds, setSelectedFriendIds] = useState<number[]>([]);

    const sendFriendsRequest = async () => {
        if (loading) return;
        if (selectedFriendIds.length === 0) {
            Alert.alert("알림", "추가할 멤버를 선택하세요.");
            return;
        }

        try {
            setLoading(true);

            await addGroupMembers(groupId, selectedFriendIds);

            Alert.alert("성공", "그룹에 멤버가 추가되었습니다!");

            route.params?.onRefresh?.();
            navigation.goBack();

        } catch (e) {
            console.warn("멤버 추가 실패:", e);
            Alert.alert("오류", "멤버 추가 중 문제가 발생했습니다.");
        } finally {
            setLoading(false);
        }
    };

    // 검색
    useEffect(() => {
        const q = searchValue.trim();
        if (q === "") {
            setCandidates([]);
            return;
        }

        const load = async () => {
            setLoading(true);
            try {
                const list = await fetchFriends();
                setCandidates(list);
            } catch (e) {
                Alert.alert("오류", "검색 실패");
            } finally {
                setLoading(false);
            }
        };

        load();
    }, [searchValue]);

    // 검색 결과 필터링
    const searchResults = useMemo(() => {
        const q = searchValue.trim().toLowerCase();
        if (!q) return [];

        return candidates.filter(
            (f) =>
                !selectedFriendIds.includes(f.friendId) &&
                !groupMemberIds.includes(f.friendId) &&
                f.nickname.toLowerCase().includes(q)
        );
    }, [searchValue, candidates, selectedFriendIds, groupMemberIds]);

    // 선택된 친구
    const selectedFriends = useMemo(() => {
        const idSet = new Set(selectedFriendIds);

        return candidates.filter(
            (f) => idSet.has(f.friendId) && !groupMemberIds.includes(f.friendId)
        );
    }, [candidates, selectedFriendIds, groupMemberIds]);

    const toggleFriend = (id: number) => {
        setSelectedFriendIds((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
        );
    };

    const resetSelected = () => setSelectedFriendIds([]);

    return (
        <SafeAreaView style={styles.safe}>
            {/* 상단 */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Icon name="chevron-back" size={26} color="#000" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>그룹 멤버 추가</Text>
                <View style={{ width: 26 }} />
            </View>

            {/* 검색 */}
            <View style={styles.searchBox}>
                <TextInput
                    value={searchValue}
                    onChangeText={setSearchValue}
                    placeholder="닉네임 검색"
                    placeholderTextColor="rgba(0,0,0,0.35)"
                    style={styles.searchInput}
                />
            </View>

            {/* 콘텐츠 */}
            <ScrollView
                style={styles.scrollWrapper}
                contentContainerStyle={[styles.scrollContent, { paddingBottom: s(100) }]}
            >
                {/* 검색 결과 */}
                {searchResults.length > 0 && (
                    <View style={styles.section}>
                        <Text style={styles.cardTitle}>검색 결과</Text>
                        <View style={styles.card}>
                            {searchResults.map((f, idx) => {
                                const isSelected = selectedFriendIds.includes(f.friendId);
                                return (
                                    <TouchableOpacity
                                        key={f.friendId}
                                        style={[styles.row, idx !== searchResults.length - 1 && styles.rowDivider]}
                                        onPress={() => toggleFriend(f.friendId)}
                                    >
                                        <View style={styles.rowLeft}>
                                            <Text style={styles.friendName}>{f.nickname}</Text>
                                            <Text style={styles.friendMeta}>#{f.friendId}</Text>
                                        </View>
                                        <View style={[styles.checkbox, isSelected && styles.checkboxOn]} />
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    </View>
                )}

                {/* 선택된 멤버 */}
                {selectedFriends.length > 0 && (
                    <View style={styles.section}>
                        <View style={styles.selectedHeader}>
                            <Text style={styles.cardTitle}>선택된 멤버</Text>
                            <TouchableOpacity onPress={resetSelected}>
                                <Text style={styles.resetText}>전체 해제</Text>
                            </TouchableOpacity>
                        </View>

                        <View style={styles.card}>
                            {selectedFriends.map((f, idx) => (
                                <TouchableOpacity
                                    key={f.friendId}
                                    style={[styles.row, idx !== selectedFriends.length - 1 && styles.rowDivider]}
                                    onPress={() => toggleFriend(f.friendId)}
                                >
                                    <View style={styles.rowLeft}>
                                        <Text style={styles.friendName}>{f.nickname}</Text>
                                        <Text style={styles.friendMeta}>#{f.friendId}</Text>
                                    </View>
                                    <View style={[styles.checkbox, styles.checkboxOn]} />
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>
                )}

                {/* 초기 */}
                {searchResults.length === 0 && selectedFriends.length === 0 && (
                    <View style={styles.emptyInitial}>
                        <Text style={styles.emptyText}>검색어를 입력해 친구를 찾아보세요.</Text>
                    </View>
                )}
            </ScrollView>

            {/* 하단 버튼 */}
            {selectedFriends.length > 0 && (
                <TouchableOpacity
                    style={[styles.sendButton, { bottom: insets.bottom + s(16) }]}
                    onPress={sendFriendsRequest}
                >
                    <Text style={styles.sendButtonText}>멤버 추가</Text>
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