import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, View, Text, Dimensions, TouchableOpacity } from 'react-native';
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

import FriendGridTimetable from './FriendGridTimetable';
import { Ionicons as Icon } from '@expo/vector-icons';

const SCREEN_WIDTH = Dimensions.get('screen').width;
const SCREEN_HEIGHT = Dimensions.get('screen').height;
const DAY_LABELS = ['월', '화', '수', '목', '금', '토', '일'];

// --- 한 주의 날짜/요일 + 그리드를 렌더링 ---
const WeekView = ({
  startDate,
  friendId,
}: {
  startDate: Date;
  friendId: number;
}) => {
  const weekDays = eachDayOfInterval({
    start: startOfWeek(startDate, { weekStartsOn: 1 }),
    end: add(startOfWeek(startDate, { weekStartsOn: 1 }), { days: 6 }),
  });

  return (
    <View style={styles.weekContainer}>
      {/* --- 요일 + 날짜 헤더 --- */}  
      <View style={styles.weekHeader}>
        {weekDays.map((day, index) => (
          <View key={index} style={styles.dayHeader}>
            <Text style={styles.dayLabel}>{DAY_LABELS[index]}</Text>
            <View style={[styles.dateCircle, isToday(day) && styles.todayCircle]}>
              <Text
                style={[
                  styles.dateText,
                  isToday(day) && styles.todayText,
                  !isSameMonth(day, startOfWeek(startDate, { weekStartsOn: 1 })) &&
                    styles.otherMonthText,
                ]}
              >
                {format(day, 'd')}
              </Text>
            </View>
          </View>
        ))}
      </View>

      {/* --- 친구 주간 그리드 (스크롤 포함) --- */}
      <FriendGridTimetable startDate={startDate} friendId={friendId} />
    </View>
  );
};

// --- 친구 시간표 메인 페이지 ---
export default function FriendTimetableScreen({ navigation, route }: any) {
  const pagerRef = useRef<PagerView>(null);
  const [weeks, setWeeks] = useState<Date[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());

  const { id, nickname } = route.params;

  // 초기 주 설정 (이전/현재/다음 주)
  useEffect(() => {
    const today = new Date();
    const currentWeekStart = startOfWeek(today, { weekStartsOn: 1 });
    const prevWeekStart = sub(currentWeekStart, { weeks: 1 });
    const nextWeekStart = add(currentWeekStart, { weeks: 1 });
    setWeeks([prevWeekStart, currentWeekStart, nextWeekStart]);
  }, []);

  // 페이지 변경 시 호출
  const handlePageSelected = (event: PagerViewOnPageSelectedEvent) => {
    const { position } = event.nativeEvent;

    setCurrentDate(weeks[position]);

    // 오른쪽 끝 → 다음 주 추가
    if (position === weeks.length - 1) {
      const lastWeekStartDate = weeks[weeks.length - 1];
      const newNextWeek = add(lastWeekStartDate, { weeks: 1 });
      setWeeks((prevWeeks) => [...prevWeeks, newNextWeek]);
    }

    // 왼쪽 끝 → 이전 주 추가
    if (position === 0) {
      const firstWeekStartDate = weeks[0];
      const newPrevWeek = sub(firstWeekStartDate, { weeks: 1 });
      setWeeks((prevWeeks) => [newPrevWeek, ...prevWeeks]);
      pagerRef.current?.setPageWithoutAnimation(1);
    }
  };

  if (weeks.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <Text>로딩 중...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* --- 상단 헤더 --- */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={8}>
          <Icon name="chevron-back" size={26} color="#000" />
        </TouchableOpacity>

        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>{nickname}님의 시간표</Text>
        </View>

        <View style={{ width: 26 }} />
      </View>

      {/* --- 월 표시 --- */}
      <View style={styles.titleHeader}>
        <Text style={styles.titleText}>
          {format(currentDate, 'yyyy년 M월', { locale: ko })}
        </Text>
      </View>

      {/* --- 주간 스와이프 --- */}
      <PagerView
        ref={pagerRef}
        style={styles.pagerView}
        initialPage={1}
        onPageSelected={handlePageSelected}
      >
        {weeks.map((weekStartDate) => (
          <View key={weekStartDate.toISOString()}>
            <WeekView startDate={weekStartDate} friendId={id} />
          </View>
        ))}
      </PagerView>
    </SafeAreaView>
  );
}

// --- 스타일 시트 (내 TimetableScreen이랑 거의 동일) ---
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    width: SCREEN_WIDTH,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#eee',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111',
    textAlign: 'center',
    width: '100%',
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
  weekHeader: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    paddingBottom: 8,
    paddingLeft: 25, 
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
    color: '#aaa',
  },
});