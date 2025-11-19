import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, View, Text, Dimensions, TouchableOpacity, Image } from 'react-native';
import PagerView from 'react-native-pager-view';
import type { PagerViewOnPageSelectedEvent } from 'react-native-pager-view';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  startOfWeek,
  add,
  sub,
  format,
  eachDayOfInterval,
  isToday,
  isSameMonth,
} from 'date-fns';
import { ko } from 'date-fns/locale';
import Entypo from '@expo/vector-icons/Entypo';

import GridTimetable from './GridTimetable';
import { Ionicons as Icon, Ionicons } from '@expo/vector-icons';
import { fetchCurrentUser, fetchProfileImageUrl } from "../../api/userApi";

// TODO: 코드 분리 및 리팩토링 필요
// 아래 상단 네비게이션바 추가해줘야함

const SCREEN_WIDTH = Dimensions.get('screen').width;
const SCREEN_HEIGHT = Dimensions.get('screen').height;
const DAY_LABELS = ['월', '화', '수', '목', '금', '토', '일'];

// --- 한 주의 날짜와 시간표를 렌더링하는 컴포넌트 ---
const WeekView = ({ startDate }: { startDate: Date }) => {
  const weekDays = eachDayOfInterval({
    start: startDate,
    end: add(startDate, { days: 6 }),
  });

  // 24시간 시간표 UI 생성을 위한 더미 배열
  // const hours = Array.from({ length: 24 }, (_, i) => i);

  return (
    <View style={styles.weekContainer}>

      {/* --- 요일과 날짜 헤더 --- */}
      <View style={styles.header}>
        {weekDays.map((day, index) => (
          <View key={index} style={styles.dayHeader}>
            <Text style={styles.dayLabel}>{DAY_LABELS[index]}</Text>
            <View style={[styles.dateCircle, isToday(day) && styles.todayCircle]}>
              <Text style={[
                styles.dateText,
                isToday(day) && styles.todayText,
                !isSameMonth(day, startDate) && styles.otherMonthText
              ]}>
                {format(day, 'd')}
              </Text>
            </View>
          </View>
        ))}
      </View>

      {/* 그리드 주간 시간표 */}
      <GridTimetable startDate={startDate} />

    </View>
  );
};

// 시간표 메인 페이지
export default function TimetableScreen({ navigation }: any) {
  const pagerRef = useRef<PagerView>(null);
  const [weeks, setWeeks] = useState<Date[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());

  // --- 유저 정보 관련 상태 (여기로 이동) ---
  const [loginUserName, setLoginUserName] = useState<string | null>(null);
  const [profileImage, setProfileImage] = useState<string | null>(null);

  useEffect(() => {
    const loadUserData = async () => {
      try {
        const user = await fetchCurrentUser();
        setLoginUserName(user.nickname);

        const imgUrl = await fetchProfileImageUrl();
        setProfileImage(imgUrl);
      } catch (e) {
        console.log("유저 정보 로드 실패:", e);
      }
    };

    loadUserData();
  }, []);

  // 앱이 처음 로드될 때 이전 주, 현재 주, 다음 주를 설정
  useEffect(() => {
    const today = new Date();
    const currentWeekStart = startOfWeek(today, { weekStartsOn: 1 }); // 0: 일요일 시작
    const prevWeekStart = sub(currentWeekStart, { weeks: 1 });
    const nextWeekStart = add(currentWeekStart, { weeks: 1 });
    setWeeks([prevWeekStart, currentWeekStart, nextWeekStart]);
  }, []);

  // 페이지가 변경될 때 호출되는 함수 (무한 스와이프 로직)
  const handlePageSelected = (event: PagerViewOnPageSelectedEvent) => {
    const { position } = event.nativeEvent;

    // 현재 표시된 날짜를 업데이트
    setCurrentDate(weeks[position]);

    // **오른쪽 스와이프**: 마지막 페이지에 도달하면 다음 주를 배열 끝에 추가
    if (position === weeks.length - 1) {
      const lastWeekStartDate = weeks[weeks.length - 1];
      const newNextWeek = add(lastWeekStartDate, { weeks: 1 });
      setWeeks((prevWeeks) => [...prevWeeks, newNextWeek]);
    }

    // **왼쪽 스와이프**: 첫 페이지에 도달하면 이전 주를 배열 앞에 추가
    if (position === 0) {
      const firstWeekStartDate = weeks[0];
      const newPrevWeek = sub(firstWeekStartDate, { weeks: 1 });
      setWeeks((prevWeeks) => [newPrevWeek, ...prevWeeks]);

      // 중요: 새로운 페이지가 앞에 추가되면 UI가 깜빡이지 않도록
      // 애니메이션 없이 현재 페이지를 새로운 인덱스(1)로 즉시 재설정합니다.
      pagerRef.current?.setPageWithoutAnimation(1);
    }
  };

  // 초기 주 데이터가 로드되기 전 로딩 화면 표시
  if (weeks.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <Text>로딩 중...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topHeader}>

        <View style={styles.userBox}>
          <Image
            source={{ uri: profileImage ?? "https://via.placeholder.com/150" }}
            style={styles.userImg}
          />

          <Text style={styles.userNameText}>
            {loginUserName ?? "사용자"}님의 캘린더
          </Text>
        </View>

        <View style={styles.actionIcons}>
          <TouchableOpacity
            onPress={() => navigation.navigate('Lecture')}
            style={[styles.iconButton, { paddingRight: 0 }]}
          >
            <Ionicons name="calendar" size={28} color="black" />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.iconButton, styles.plusIcon]}
            onPress={() => navigation.navigate("AddSchedule")}>
            <Entypo name="plus" size={32} color="black" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.titleHeader}>
        <Text style={styles.titleText}>
          {format(currentDate, 'yyyy년 M월', { locale: ko })}
        </Text>
      </View>

      <PagerView
        ref={pagerRef}
        style={styles.pagerView}
        initialPage={1} // 시작 페이지: 현재 주(배열의 1번 인덱스)
        onPageSelected={handlePageSelected}
      >
        {weeks.map((weekStartDate) => (
          <View key={weekStartDate.toISOString()}>
            <WeekView startDate={weekStartDate} />
          </View>
        ))}
      </PagerView>
      {/* 하단 탭바 */}
      <View style={styles.tabBar}>
        <TouchableOpacity onPress={() => navigation.navigate("FriendsList")}>
          <Icon name="people-outline" size={28} color="#000" />
          <Text style={styles.tabBarText}>친구</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate("GroupMain")}>
          <Icon name="person-add-outline" size={28} color="#000" />
          <Text style={styles.tabBarText}> 그룹</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.replace("MainPage")}>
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

// --- 스타일 시트 ---
const styles = StyleSheet.create({
  topHeader: {
    height: SCREEN_HEIGHT / 11,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  actionIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
  },
  iconButton: {
    padding: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  nicknameBox: {
    height: SCREEN_HEIGHT / 17,
    width: 150,
    backgroundColor: '#F1F3F5',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 25,
    borderRadius: 20,
    shadowOpacity: 0.1, // 그림자 투명도 (0에 가까울수록 연함)
    shadowRadius: 15,
    // --- iOS 전용 그림자 설정 ---
    shadowColor: "#000", // 그림자 색상 (보통 검은색)
    shadowOffset: {
      width: 0,
      height: 4, // 그림자가 아래쪽으로 얼마나 떨어질지
    },
    // --- Android 전용 그림자 설정 ---
    elevation: 8, // 안드로이드에서 그림자를 만드는 값 (클수록 진하고 넓어짐)
  },
  plusIcon: {
    marginLeft: 4,
  },
  container: {
    flex: 1,
    backgroundColor: '#fff',
    width: SCREEN_WIDTH
  },
  titleHeader: {
    padding: 10,
    alignItems: 'center',
  },
  titleText: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  pagerView: {
    flex: 1,
  },
  weekContainer: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    paddingBottom: 8,
    paddingLeft: 25
  },
  dayHeader: {
    width: (SCREEN_WIDTH - 25) / 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayLabel: {
    fontSize: 12,
    color: '#888',
    marginBottom: 4,
  },
  dateCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  todayCircle: {
    backgroundColor: '#1a73e8',
  },
  dateText: {
    fontSize: 16,
    fontWeight: '500',
  },
  todayText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  otherMonthText: {
    color: '#aaa', // 현재 월이 아닌 날짜는 연하게 표시
  },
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
  userBox: {
  flexDirection: "row",
  alignItems: "center",
  marginLeft: 20,
  backgroundColor: "#F1F3F5",
  paddingHorizontal: 12,
  paddingVertical: 6,
  borderRadius: 20,
  elevation: 4,
  shadowColor: "#000",
  shadowOpacity: 0.1,
  shadowOffset: { width: 0, height: 3 },
  shadowRadius: 6,
},

userImg: {
  width: 32,
  height: 32,
  borderRadius: 16,
  marginRight: 10,
},

userNameText: {
  fontSize: 14,
  fontWeight: "600",
},
});