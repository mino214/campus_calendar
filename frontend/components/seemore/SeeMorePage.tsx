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

export default function SeeMorePage({ navigation }: any) {
  return (
    <SafeAreaView style={styles.safe}>
      {/* 상단 헤더 */}
      <View>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Icon name="chevron-back" size={26} color="#000" />
          </TouchableOpacity>
        </View>
        <View style={styles.header2}>
          <Text style={styles.title}>더보기</Text>
        </View>
      </View>

      {/* 화면 가운데 콘텐츠 */}
      <ScrollView contentContainerStyle={styles.contentContainer}>
        <View style={styles.separator} />
        <TouchableOpacity style={styles.menuItem}>
          <Text style={styles.menuText}>Recap</Text>
        </TouchableOpacity>
        <View style={styles.separator} />

        <TouchableOpacity style={styles.menuItem}>
          <Text style={styles.menuText}>도전과제</Text>
        </TouchableOpacity>
        <View style={styles.separator} />

        <TouchableOpacity
            style={styles.menuItem}
            onPress={()=> navigation.navigate("MyPage")}
        >
          <Text style={styles.menuText}>MyPage</Text>
        </TouchableOpacity>
        <View style={styles.separator} />
      </ScrollView>

      {/* 하단 탭바 */}
      <View style={[styles.tabBar, {position: "absolute", bottom: 30, left:0, right: 0} ]}>
        <TouchableOpacity onPress={() => navigation.navigate("FriendList")}>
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
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  header2: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
  },
  title: { fontSize: 35, fontWeight: "500", color: "#000" },
  contentContainer: {
    flexGrow: 1,
    // justifyContent: "upper",
    marginTop: 40,
    paddingHorizontal: 16,
    backgroundColor: "#fff",
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 20,
  },
  menuText: { fontSize: 16, color: "#000" },
  separator: { height: 1, backgroundColor: "#eee" },
  tabBar: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    borderTopWidth: 1,
    borderColor: "#ddd",
    paddingVertical: 10,
  },
  tabBarText: {
    fontSize: 12,
    fontWeight: "500",
    color: "#000",
    marginTop: 2,
  },
});
