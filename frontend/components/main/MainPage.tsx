import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { createNativeStackNavigator } from '@react-navigation/native-stack';
const Stack = createNativeStackNavigator();
import { Calendar } from "react-native-calendars";
import { Ionicons as Icon } from '@expo/vector-icons';

// api 호출
import type { User } from "../../api/types";
import { fetchCurrentUser, fetchProfileImageUrl } from "../../api/userApi";



export default function MainPage({ navigation }: any) {
  //날짜.
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const dd = String(today.getDate()).padStart(2, "0");
  const formattedToday = `${yyyy}-${mm}-${dd}`;
  const [selected, setSelected] = useState(formattedToday);

  // 서버에서 유저 정보 받아오기 
  const [LoginUserName, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [profileImg, setProfileImg] = useState<{ uri: string }>({
  uri: "https://via.placeholder.com/150",
});

  useEffect(() => {
    const loadUserData = async () => {
      try {
        const user = await fetchCurrentUser();        // 유저 정보 불러오기
        setUser(user.nickname);                       // 닉네임 저장
        const imgUrl = await fetchProfileImageUrl();  // 프로필 이미지 URL 불러오기
        setProfileImg({ uri: imgUrl });               // 이미지 상태 업데이트
      } catch (err) {
        setError("유저 정보를 불러오지 못했습니다.");
      } finally {
        setLoading(false);
      }
    };
    loadUserData();
  }, []);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        {/* 상단 프로필 & 알림 */}
        <View style={styles.profileWrap}>
          <Image source={profileImg} style={styles.profileImg} />
          <Text style={styles.profileText}>{LoginUserName}님의 캘린더</Text>
        </View>
        <View style={styles.header}>
          {/* 상단 프로필  */}
          <View>
          </View>
          {/*<View style={styles.profileWrap}>
                <Image source={profileImg} style={styles.profileImg} />
                <Text style={styles.profileText}>{LoginUserName}님의 캘린더</Text>
            </View> */}
          {/* 알람 페이지 버튼 */}
          <TouchableOpacity onPress={() => navigation.navigate("MainAlert")}>
            <Icon name="notifications-outline" size={26} color="#000" />
          </TouchableOpacity>
        </View>

        {/* 캘린더 */}
        <View style={styles.calendarWrap}>
          <Calendar
            current={selected}
            onDayPress={(day) => setSelected(day.dateString)}
            markedDates={{
              [selected]: { selected: true, marked: true, selectedColor: "#4D9FFF" },
            }}
            theme={{
              todayTextColor: "#4D9FFF",
              arrowColor: "#4D9FFF",
              textDayFontWeight: "500",
              textMonthFontWeight: "bold",
            }}
          />
        </View>

        {/* 일정 리스트 */}
        <View style={styles.eventList}>
          <View style={[styles.eventItem, { backgroundColor: "#E8F5E9" }]}>
            <View style={[styles.eventDot, { backgroundColor: "#4CAF50" }]} />
            <Text style={styles.eventText}>
              (모임) 러스트 스터디 12:00 ~ 14:00
            </Text>
          </View>

          <View style={[styles.eventItem, { backgroundColor: "#E3F2FD" }]}>
            <View style={[styles.eventDot, { backgroundColor: "#3F51B5" }]} />
            <Text style={styles.eventText}>
              (수업) 소프트웨어 공학 14:20 ~ 16:00
            </Text>
          </View>
        </View>
      </View>

      {/* 하단 탭바 */}
      <View style={styles.tabBar}>
        <TouchableOpacity
          onPress={() => navigation.navigate("FriendsList")}>
          <Icon name="people-outline" size={28} color="#000" />
          <Text style={styles.tabBarText}>친구</Text>
        </TouchableOpacity>

        <TouchableOpacity>
          <Icon name="person-add-outline" size={28} color="#000" />
          <Text style={styles.tabBarText}> 그룹</Text>
        </TouchableOpacity>

        <TouchableOpacity>
          <Icon name="home-outline" size={28} color="#000" />
          <Text style={styles.tabBarText}>   홈</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.replace("TimetableContainer")}>
          <Icon name="calendar-outline" size={28} color="#000" />
          <Text style={styles.tabBarText}>내시간표</Text>
        </TouchableOpacity>

        <TouchableOpacity>
          <Icon name="menu-outline" size={28} color="#000" />
          <Text style={styles.tabBarText}>더보기</Text>
        </TouchableOpacity>

      </View>
    </SafeAreaView>
  );
}

//css
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fff" },
  container: { flex: 1, paddingHorizontal: 16, position: "relative" },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
  },
  profileWrap: {
    width: 180,
    position: "absolute",
    left: 15,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EBEEFA",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 16,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.5,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
  },
  profileImg: { width: 30, height: 30, borderRadius: 15, marginRight: 8 },
  profileText: { fontSize: 14, fontWeight: "500" },
  calendarWrap: {
    marginTop: 12,
    borderRadius: 12,
    backgroundColor: "#fff",
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  eventList: {
    marginTop: 16,
  },
  eventItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 2,
  },
  eventDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginRight: 10,
  },
  eventText: { fontSize: 14, fontWeight: "500", color: "#333" },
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
