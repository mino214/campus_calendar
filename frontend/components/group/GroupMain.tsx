import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,

} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons as Icon } from "@expo/vector-icons";

// API 불러오기
import { fetchGroups} from "../../api/groupApi";
import type { UserGroup } from "../../api/types";

export default function GroupMain({ navigation }: any) {

  // 서버에서 가져온 그룹 목록 상태
  const [data, setData] = useState<UserGroup[]>([]);
  const [loading, setLoading] = useState(false);

  // 처음 마운트될 때 그룹 목록 불러오기
  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const groups = await fetchGroups();
        setData(groups);
        console.log("그룹 목록 불러오기 성공", groups);
      } catch (e) {
        console.warn("그룹 목록 불러오기 실패", e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);


  return (
    <SafeAreaView style={styles.safe}>
      {/* 상단 헤더 */}
      <View>
        <View style={styles.header2}>
          <Text style={styles.title}>그룹 관리</Text>
        </View>
      </View>

      {/* 화면 가운데 콘텐츠 */}
      <ScrollView contentContainerStyle={styles.contentContainer}>
        <View style={styles.groupContainer}>
          <View style={styles.groupList}>

            {data.length === 0 && (
              <View style={{ alignItems: "center", paddingVertical: 40 }}>
                <Text style={{ fontSize: 16, color: "#555", fontWeight: "600" }}>
                  속한 그룹이 없어요
                </Text>
                <Text style={{ fontSize: 13, color: "#888", marginTop: 4 }}>
                  새로운 그룹을 만들거나 참여해보세요!
                </Text>
              </View>
            )}

            {data.map((g) => (
              <TouchableOpacity
                key={g.groupId} activeOpacity={0.85} style={styles.groupItem}
                onPress={() => navigation.navigate("GroupDetailPage", { group: g })}
              >
                {/* 왼쪽: 아이콘 + 이름 */}
                <View style={styles.groupLeft}>

                  {g.profileImage ? (
                    // 버에서 받은 이미지가 있는 경우 (우선 표시)
                    <Image
                      source={{ uri: g.profileImage }}
                      style={styles.groupIconImage}
                    />
                  ) : (
                    // 이미지 없으면 기존 더미 이미지 표시
                    <Image
                      source={require("../../assets/images/dummy_profile.png")}
                      style={styles.groupIconImage}
                    />
                  )}

                  <Text style={styles.groupName}>{g.groupName}</Text>
                </View>

                {/* 오른쪽: 수정 버튼 */}
                <TouchableOpacity
                  onPress={() => navigation.navigate('GroupFix', { group: g })}
                  style={styles.editButton}>
                  <Text style={styles.editButtonText}>수정</Text>
                </TouchableOpacity>
              </TouchableOpacity>
            ))}
          </View>

          {/* 하단 "그룹 생성" 버튼 */}
          <TouchableOpacity
            onPress={() => navigation.navigate('GroupMakePage1')}
            style={styles.createButton}>
            <Text style={styles.createButtonText}>그룹 생성</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* 하단 탭바 */}
      <View style={[styles.tabBar, { position: "absolute", bottom: 30, left: 0, right: 0 }]}>
        <TouchableOpacity onPress={() => navigation.navigate("FriendsList")}>
          <Icon name="people-outline" size={28} color="#000" />
          <Text style={styles.tabBarText}>친구</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate("GroupMain")}>
          <Icon name="person-add-outline" size={28} color="#000" />
          <Text style={styles.tabBarText}> 그룹</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate("MainPage")}>
          <Icon name="home-outline" size={28} color="#000" />
          <Text style={styles.tabBarText}>   홈</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate("TimetableContainer")}>
          <Icon name="calendar-outline" size={28} color="#000" />
          <Text style={styles.tabBarText}>내시간표</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate("SeeMorePage")}>
          <Icon name="menu-outline" size={28} color="#000" />
          <Text style={styles.tabBarText}>더보기</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fff" },
  header2: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
  },
  title: { fontSize: 35, fontWeight: "500", color: "#000" },

  contentContainer: {
    flexGrow: 1,
    justifyContent: "flex-start",
    marginTop: 20,
    paddingHorizontal: 16,
  },
  groupContainer: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 18,
    paddingVertical: 24,
    paddingHorizontal: 20,
    backgroundColor: "#fff",
    marginBottom: 100,
  },

  groupList: {
    flexGrow: 1,
  },

  groupItem: {
    backgroundColor: "#F4F4F6",
    borderRadius: 14,
    paddingVertical: 6,
    paddingHorizontal: 15,
    marginBottom: 14,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  groupLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  groupIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  groupIconText: {
    color: "#fff",
    fontWeight: "700",
  },
  groupName: {
    fontSize: 14,
    color: "#424242",
  },
  editButton: {
    paddingHorizontal: 0,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: "transparent",
  },
  editButtonText: {
    color: "#7A7A7A",
    fontSize: 12,
    textDecorationLine: "underline",
  },
  createButton: {
    alignSelf: "center",
    marginTop: "auto",
    paddingVertical: 0,
    paddingHorizontal: 0,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
  },
  createButtonText: {
    color: "#7A7A7A",
    fontSize: 13,
    textDecorationLine: "underline",
  },

  // ✅ 하단 탭바
  tabBar: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    borderTopWidth: 1,
    borderColor: "#ddd",
    paddingVertical: 10,
  },
  tabBarText: {
    fontSize: 12, fontWeight: "500", color: "#000000"
  },

  groupIconImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
});
