import React, { useEffect, useState } from "react";
import {
  Dimensions,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// API
import { fetchFriends } from "../../api/friendsApi";
import type { Friend } from "../../api/types";

const { width: SCREEN_W } = Dimensions.get("window");
const s = (n: number) => (SCREEN_W / 393) * n;

const PALETTE = ["#22c55e", "#ef4444", "#f59e0b", "#a855f7", "#3b82f6", "#10b981", "#f97316"];
const initialOf = (name: string) => (name?.trim()?.[0] ?? "").toUpperCase();

type Props = {
  navigation: any;
};

export default function GroupMakePage2({ navigation }: Props) {
  const [friends, setFriends] = useState<Friend[]>([]);
  const [loading, setLoading] = useState(false);

  // 이름 입력 (추가 인원 이름 같은 용도)
  const [nameInput, setNameInput] = useState("");

  // 선택된 친구들
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const list = await fetchFriends();
        setFriends(list);
        // ✅ 초기에는 아무도 선택하지 않도록 변경
        // setSelectedIds(list.map((f) => f.friendId));
      } catch (e) {
        console.warn("친구 목록 불러오기 실패", e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id]
    );
  };

  const handleNext = () => {
    // TODO: 선택된 인원 넘겨서 다음 단계로 이동
    // navigation.navigate("어떤화면", { selectedIds, nameInput });
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* 상단 back 버튼 (디자인처럼 pill 모양) */}
      <View style={styles.headerArea}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backText}>back</Text>
        </TouchableOpacity>
      </View>

      {/* 제목 / 입력 / 안내문 */}
      <View style={styles.body}>
        <Text style={styles.title}>누가 참여하나요</Text>

        <View style={styles.inputBox}>
          <TextInput
            style={styles.input}
            placeholder="이름 입력"
            placeholderTextColor="#C5C7CC"
            value={nameInput}
            onChangeText={setNameInput}
            returnKeyType="done"
          />
        </View>

        {/* 친구 리스트 카드 */}
        <View style={styles.listCard}>
          <FlatList
            data={friends}
            keyExtractor={(item) => String(item.friendId)}
            contentContainerStyle={{ paddingVertical: 10 }}
            ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
            refreshing={loading}
            onRefresh={async () => {
              setLoading(true);
              try {
                const list = await fetchFriends();
                setFriends(list);
              } finally {
                setLoading(false);
              }
            }}
            ListEmptyComponent={
              !loading ? (
                <View style={styles.emptyBox}>
                  <Text style={{ color: "#999" }}>친구가 없습니다.</Text>
                </View>
              ) : null
            }
            renderItem={({ item, index }) => {
              const bg = PALETTE[index % PALETTE.length];
              const displayName = item.nickname ?? `USER_${item.friendId}`;
              const selected = selectedIds.includes(item.friendId);

              return (
                <TouchableOpacity
                  activeOpacity={0.9}
                  onPress={() => toggleSelect(item.friendId)}
                  style={[
                    styles.friendRowOuter,
                    selected && styles.friendRowOuterSelected,
                  ]}
                >
                  <View style={styles.friendRowInner}>
                    <View style={[styles.avatar, { backgroundColor: bg }]}>
                      <Text style={styles.avatarText}>
                        {initialOf(displayName)}
                      </Text>
                    </View>
                    <Text style={styles.friendName} numberOfLines={1}>
                      {displayName}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            }}
          />
        </View>
      </View>

      {/* 하단 next 버튼 */}
      <View style={styles.bottom}>
        <TouchableOpacity
        style={styles.nextBtn}
        onPress={() => navigation.navigate('GroupMakePage3')}>
          <Text style={styles.nextText}>next</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  /* --------- 상단 back --------- */
  headerArea: {
    paddingHorizontal: s(16),
    paddingTop: s(8),
  },
  backBtn: {
    alignSelf: "flex-start",
    paddingVertical: s(4),
    paddingHorizontal: s(20),
    borderRadius: 999,
    backgroundColor: "#E1E1E5",
  },
  backText: {
    color: "#555",
    fontSize: 13,
  },

  /* --------- 본문 --------- */
  body: {
    flex: 1,
    paddingHorizontal: s(32),
    marginTop: s(36),
  },
  title: {
    fontSize: s(26),
    fontWeight: "600",
    color: "#111",
    textAlign: "center",
    marginBottom: s(32),
  },

  inputBox: {
    borderRadius: 16,
    backgroundColor: "#F3F4F6",
    paddingHorizontal: 18,
    paddingVertical: 12,
    marginBottom: s(16),
  },
  input: {
    fontSize: 14,
    color: "#111",
  },

  /* --------- 리스트 카드 --------- */
  listCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    paddingHorizontal: 14,
    paddingVertical: 4,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  friendRowOuter: {
    borderRadius: 14,
    backgroundColor: "#F5F5F7",
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  friendRowOuterSelected: {
    borderWidth: 2,
    borderColor: "#3182F6",
    backgroundColor: "#EEF4FF",
  },
  friendRowInner: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatar: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  avatarText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
  },
  friendName: {
    fontSize: 14,
    color: "#111827",
    fontWeight: "500",
    flexShrink: 1,
  },
  emptyBox: {
    paddingVertical: 20,
    alignItems: "center",
  },

  /* --------- 하단 next --------- */
  bottom: {
    paddingHorizontal: 100,
    paddingVertical: 24,
    marginBottom: 60,
  },
  nextBtn: {
    height: 44,
    borderRadius: 999,
    backgroundColor: "#007AFF",
    alignItems: "center",
    justifyContent: "center",
  },
  nextText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },
});
