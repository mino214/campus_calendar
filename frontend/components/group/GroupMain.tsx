import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons as Icon } from "@expo/vector-icons";

export default function GroupMain({ navigation }: any) {
  const groups = [
    { id: 1, name: "RUST를 사랑하는 모임", initial: "R", color: "#4CC9A6" },
    { id: 2, name: "A 프로젝트 팀플", initial: "A", color: "#F26B6B" },
    { id: 3, name: "독서 모임", initial: " ", color: "#F2C64D" },
    { id: 4, name: "C언어 조별과제", initial: "C", color: "#B388FF" },
    { id: 5, name: "캡스톤 프로젝트", initial: " ", color: "#6DA8FF" },
  ];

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
          {groups.map((g) => (
            <TouchableOpacity
            key={g.id} activeOpacity={0.85} style={styles.groupItem}
            onPress={() => navigation.navigate("GroupDetailPage", {group: g})}
            >
              {/* 왼쪽: 아이콘 + 이름 */}
              <View style={styles.groupLeft}>
                <View style={[styles.groupIcon, { backgroundColor: g.color }]}>
                  <Text style={styles.groupIconText}>{g.initial || "·"}</Text>
                </View>
                <Text style={styles.groupName}>{g.name}</Text>
              </View>

              {/* 오른쪽: 수정 버튼 */}
              <TouchableOpacity
              onPress={() => navigation.navigate('GroupFix')}
              style={styles.editButton}>
                <Text style={styles.editButtonText}>수정</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          ))}
          </View>

          {/* 하단 "그룹 생성" 버튼 */}
          <TouchableOpacity
          onPress={() => navigation.navigate('GroupMakePage1') }
          style={styles.createButton}>
            <Text style={styles.createButtonText}>그룹 생성</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* 하단 탭바 */}
      <View style={[styles.tabBar, { position: "absolute", bottom: 30, left: 0, right: 0 }]}>
        <TouchableOpacity onPress={() => navigation.navigate("FriendList")}>
          <Icon name="people-outline" size={28} color="#000" />
          <Text style={styles.tabBarText}>친구</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={()=> navigation.navigate("GroupMain")}>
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

  // ✅ 콘텐츠 영역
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
    marginBottom: 100, // ✅ 탭바 공간 확보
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
});
