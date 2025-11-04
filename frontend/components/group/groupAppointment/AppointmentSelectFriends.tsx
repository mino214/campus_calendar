import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, FlatList, Pressable, Dimensions,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons as Icon } from "@expo/vector-icons";
import { StatusBar } from "react-native";

import { fetchFriends } from "../../../api/friendsApi";
import type { Friend } from "../../../api/types";

const SCREEN_HEIGHT = Dimensions.get('screen').height;
const { width: SCREEN_W } = Dimensions.get("window");
const s = (n: number) => (SCREEN_W / 393) * n;

const PALETTE = ["#22c55e", "#ef4444", "#f59e0b", "#a855f7", "#3b82f6", "#10b981", "#f97316"];
const initialOf = (name: string) => (name?.trim()?.[0] ?? "").toUpperCase();

export default function AppointmentSelectFriends({ route, navigation }: any) {
  const { title, memo } = route.params;
  const insets = useSafeAreaInsets();

  const [data, setData] = useState<Friend[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedFriends, setSelectedFriends] = useState<number[]>([]); 

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const friends = await fetchFriends();
        setData(friends);
      } catch (e) {
        console.warn("친구 목록 불러오기 실패", e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const toggleSelect = (id: number) => {
    setSelectedFriends((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedFriends.length === data.length) {
      // 이미 전부 선택된 경우 → 전체 해제
      setSelectedFriends([]);
    } else {
      // 하나라도 빠진 경우 → 전체 선택
      setSelectedFriends(data.map((f) => f.friendId));
    }
  };

  const allSelected = selectedFriends.length === data.length && data.length > 0;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.backHeader}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="chevron-back" size={26} color="#000" />
        </TouchableOpacity>
      </View>

      <View style={styles.innerContainer}>
        <Text style={styles.title}>누가 함께하나요?</Text>
         <TouchableOpacity style={styles.selectAllContainer} onPress={toggleSelectAll}>
          <Icon
            name={allSelected ? "checkbox" : "square-outline"}
            size={22}
            color={allSelected ? "#3b82f6" : "#6b7280"}
          />
          <Text style={[styles.selectAllText, allSelected && { color: "#3b82f6" }]}>
            모든 인원이 참가해요
          </Text>
        </TouchableOpacity>
      </View>
      

      {/* 친구 리스트 */}
      <FlatList
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 12, paddingBottom: insets.bottom + 100 }}
        data={data}
        refreshing={loading}
        onRefresh={async () => {
          setLoading(true);
          try {
            setData(await fetchFriends());
          } finally {
            setLoading(false);
          }
        }}
        keyExtractor={(item) => String(item.friendId)}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        renderItem={({ item, index }) => {
          const bg = PALETTE[index % PALETTE.length];
          const displayName = item.nickname ?? `USER_${item.friendId}`;
          const isSelected = selectedFriends.includes(item.friendId);

          return (
            <View style={styles.cardShadow}>
              <Pressable
                android_ripple={{ color: "#e5e7eb" }}
                style={[
                  styles.card,
                  isSelected && { backgroundColor: "#dbeafe", borderColor: "#3b82f6", borderWidth: 1 },
                ]}
                onPress={() => toggleSelect(item.friendId)}
              >
                <View style={[styles.avatar, { backgroundColor: bg }]}>
                  <Text style={styles.avatarText}>{initialOf(displayName)}</Text>
                </View>
                <Text numberOfLines={1} style={styles.name}>
                  {displayName + "#" + item.friendId}
                </Text>
                {isSelected && <Icon name="checkmark-circle" size={22} color="#3b82f6" />}
              </Pressable>
            </View>
          );
        }}
        ListEmptyComponent={
          !loading ? (
            <View style={{ padding: 24, alignItems: "center" }}>
              <Text style={{ color: "#777" }}>친구가 없습니다.</Text>
            </View>
          ) : null
        }
      />

      <TouchableOpacity
        style={[styles.nextButton, { bottom: insets.bottom + 20 }]}
        onPress={() =>
          navigation.navigate("AppointmentCreateTime", {
            title,
            memo,
            selectedFriends,
          })
        }
      >

        <Text style={styles.buttonText}>Next</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  backHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  container: { flex: 1, backgroundColor: "#FFFFFF" },
  innerContainer: {
    alignItems: "center",
    paddingVertical: 10,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 10,
  },
  selectAllContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  selectAllText: {
    marginLeft: 6,
    fontSize: 16,
    color: "#6b7280",
    fontWeight: "500",
  },
  card: {
    backgroundColor: "#F3F4F6",
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
  },
  cardShadow: {
    borderRadius: 12,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
    backgroundColor: "transparent",
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  avatarText: { color: "#fff", fontWeight: "700", fontSize: 14 },
  name: { flex: 1, fontSize: 15, color: "#111827", fontWeight: "600" },
  nextButton: {
    position: "absolute",
    alignSelf: "center",
    width: "40%",
    height: 45,
    backgroundColor: "#007AFF",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "600",
  },
});