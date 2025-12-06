// MainPage.tsx
import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Animated,
  Pressable,
  Easing,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Calendar } from "react-native-calendars";
import { Ionicons as Icon } from "@expo/vector-icons";

import { fetchCurrentUser, fetchProfileImageUrl } from "../../api/userApi";

import { fetchDailySchedule } from "../../api/scheduleApi/getScheduleApi";
import type { DaySchedule } from "../../api/scheduleApi/getScheduleApi";;


export default function MainPage({ navigation }: any) {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const dd = String(today.getDate()).padStart(2, "0");
  const formattedToday = `${yyyy}-${mm}-${dd}`;
  const [selected, setSelected] = useState(formattedToday);

  // --- 유저 정보 관련 상태
  const [LoginUserName, setUser] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 프로필 이미지 상태 (바꿔야함)
  const [profileImage, setProfileImage] = useState<{ uri: string }>({
    uri: "https://via.placeholder.com/150",
  });

  // --- 일정 관련 상태
  const [items, setItems] = useState<DaySchedule[]>([]);
  const [schedLoading, setSchedLoading] = useState(false);
  const [schedError, setSchedError] = useState<string | null>(null);

  // 카테고리 색상 매핑
  const colorByCategory = (c: DaySchedule['type']) => {
    switch (c) {
      case 'group':
        return { bg: '#FFF3E0', dot: '#FB8C00', label: '그룹' };
      case 'personal':
        return { bg: '#E8F5E9', dot: '#43A047', label: '개인' };
      default:
        return { bg: '#EEEEEE', dot: '#4dabf7', label: '수업' };
    }
  };

  // --- 데이터 로드
  useEffect(() => {
    const loadUserData = async () => {
      try {
        const user = await fetchCurrentUser();
        setUser(user.nickname);
        const imgUrl = await fetchProfileImageUrl();
        setProfileImage({ uri: imgUrl });
      } catch (err) {
        setError("유저 정보를 불러오지 못했습니다.");
      } finally {
        setLoading(false);
      }
    };
    loadUserData();
  }, []);

  useEffect(() => {
    const loadDay = async () => {
      try {
        setSchedLoading(true);
        setSchedError(null);
        const data = await fetchDailySchedule(selected);
        setItems(data);
      } catch (e) {
        setSchedError('일정을 불러오지 못했습니다.');
        setItems([]);
      } finally {
        setSchedLoading(false);
        console.log('GET', `/users/me/schedules/${selected}/day`);
      }
    };
    loadDay();
  }, [selected]);

  // 확장 애니메이션 상태
  const [expanded, setExpanded] = useState(false);
  const anim = useRef(new Animated.Value(0)).current;

  const collapsed_height = 44;
  const expanded_extra = 150;

  const toggleExpand = () => {
    const toValue = expanded ? 0 : 1;
    Animated.timing(anim, {
      toValue,
      duration: 220,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
    setExpanded(!expanded);
  };

  const animatedHeight = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [collapsed_height, collapsed_height + expanded_extra],
  });

  const extraOpacity = anim;
  const extraTranslateY = anim.interpolate({ inputRange: [0, 1], outputRange: [-6, 0] });
  const dummyProfileImg = require("../../assets/images/dummy_profile.png");

  // 예시로 보여줄 다른 캘린더 목록 (더미 데이터)
  const otherCalendars = [
    { id: "cal1", title: "동아리 캘린더" },
    { id: "cal2", title: "동아리 캘린더2" },
    { id: "cal3", title: "동아리 캘린더3" },
    { id: "cal4", title: "동아리 캘린더4" },
    { id: "cal5", title: "동아리 캘린더5" },
    { id: "cal6", title: "동아리 캘린더6" },
    { id: "cal7", title: "동아리 캘린더7" },
  ];

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        {/* 오버레이: 확장 시에만 터치로 닫히게 함 */}
        {expanded && <Pressable style={styles.overlay} onPress={toggleExpand} />}

        {/* 프로필 박스(애니메이션으로 높이 확장) */}
        <Animated.View style={[styles.profileWrap, { height: animatedHeight }]}>
          <TouchableOpacity activeOpacity={0.9} onPress={toggleExpand} style={styles.profileInner}>
            <Image source={profileImage.uri ? profileImage : dummyProfileImg} style={styles.profileImg} />
            <Text style={styles.profileText}>{LoginUserName ?? "사용자"}님의 캘린더</Text>
          </TouchableOpacity>

          {/* 확장될 때 보여질 추가 콘텐츠 (스크롤 가능) */}
          <Animated.View
            style={{
              opacity: extraOpacity,
              transform: [{ translateY: extraTranslateY }],
              marginTop: 8,
              paddingHorizontal: 4,
              width: "100%",
              maxHeight: expanded_extra,
              height: animatedHeight,
            }}
            pointerEvents={expanded ? "auto" : "none"}
          >
            <ScrollView
              style={{ maxHeight: expanded_extra }}
              contentContainerStyle={{ paddingVertical: 4 }}
              showsVerticalScrollIndicator={true}
            >
              {otherCalendars.map((cal) => (
                <TouchableOpacity
                  key={cal.id}
                  style={styles.extraItem}
                  onPress={() => {
                    console.log("선택:", cal.id);
                    // 필요 시 캘린더 선택 시 동작 추가 가능
                  }}
                >
                  <Image source={profileImage.uri ? profileImage : dummyProfileImg} style={styles.calendarImg} />
                  <Text style={styles.extraText}>{cal.title}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </Animated.View>
        </Animated.View>

        {/* 상단 헤더 (원본 그대로) */}
        <View style={styles.header}>
          <View />
          <TouchableOpacity onPress={() => navigation.navigate("MainAlert")}>
            <Icon name="notifications-outline" size={26} color="#000" />
          </TouchableOpacity>
        </View>

        {/* 캘린더 (원본 그대로) */}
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

        {/* 일정 리스트 (원본 그대로) */}
        <View style={styles.eventList}>
          {schedLoading && <Text>일정 불러오는 중…</Text>}
          {schedError && <Text style={{ color: 'red' }}>{schedError}</Text>}
          {!schedLoading && !schedError && items.length === 0 && (
            <Text>선택한 날짜에 일정이 없습니다.</Text>
          )}

          {!schedLoading && !schedError && items.map((it) => {
            const pal = colorByCategory(it.type);
            const from = new Date(it.startTime);
            const to = new Date(it.endTime);
            // const hhmm = (d: Date) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
            
            const hhmm = (d: Date) => {
              // 1. 들어온 날짜 데이터를 UTC 기준으로 간주하고 9시간(ms 단위)을 더합니다.
              // 32400000ms = 9시간 * 60분 * 60초 * 1000
              const kstDate = it.type=='lecture' ? new Date(d.getTime()+32400000) : new Date(d.getTime())  

              // 2. 더해진 시간에서 getUTCHours()를 사용해 시간을 뽑아냅니다.
              // (이미 9시간을 더했으므로 UTC 메서드를 써야 정확한 한국 시간이 나옵니다)
              return `${String(kstDate.getUTCHours()).padStart(2, '0')}:${String(kstDate.getUTCMinutes()).padStart(2, '0')}`;
            };

            return (
              <View key={it.id} style={[styles.eventItem, { backgroundColor: pal.bg }]}>
                <View style={[styles.eventDot, { backgroundColor: pal.dot }]} />
                <Text style={styles.eventText}>
                  ({pal.label}) {it.title} {hhmm(from)} ~ {hhmm(to)}
                </Text>
              </View>
            );
          })}
        </View>
      </View>

      {/* 하단 탭바 (원본 그대로) */}
      <View style={styles.tabBar}>
        <TouchableOpacity onPress={() => navigation.navigate("FriendsList")}>
          <Icon name="people-outline" size={28} color="#000" />
          <Text style={styles.tabBarText}>친구</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.replace('GroupMain')}>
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

        <TouchableOpacity onPress={() => navigation.navigate("SeeMorePage")}>
          <Icon name="menu-outline" size={28} color="#000" />
          <Text style={styles.tabBarText}>더보기</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

// styles (원본 스타일 기반으로 모달 관련 스타일 포함)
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
    width: 190,
    position: "absolute",
    left: 15,
    flexDirection: "column",
    alignItems: "center",
    backgroundColor: "#EBEEFA",
    paddingVertical: 0,
    paddingHorizontal: 0,
    borderRadius: 16,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.5,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    zIndex: 10,
    overflow: "hidden",
  },
  profileInner: {
    flexDirection: "row",
    alignItems: "center",
    height: 44,
    paddingHorizontal: 10,
  },
  profileImg: { width: 30, height: 30, borderRadius: 15, marginRight: 5 },
  calendarImg: { width: 30, height: 30, borderRadius: 15, marginRight: 12, marginLeft: 8 },
  profileText: { fontSize: 14, fontWeight: "500"},
  calendarWrap: {
    marginTop: 25,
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
  extraItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 6,
    paddingHorizontal: 4,
    borderRadius: 8,
  },
  extraText: { fontSize: 13, marginLeft: 8 },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 5,
  },
});
