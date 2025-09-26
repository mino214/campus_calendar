import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, View, Text, ScrollView, Dimensions, TouchableOpacity } from 'react-native';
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
  const hours = Array.from({ length: 24 }, (_, i) => i);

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

      <GridTimetable startDate={startDate}/>

      {/* --- 시간표 그리드 --- */}
      {/* <ScrollView>
        <View style={styles.timetableGrid}>
          {hours.map((hour) => (
            <View key={hour} style={styles.hourRow}>
              <Text style={styles.hourLabel}>{`${hour.toString().padStart(2, '0')}:00`}</Text>
              <View style={styles.hourLine} />
            </View>
          ))}
        </View>
      </ScrollView> */}
    </View>
  );
};

// --- 메인 앱 컴포넌트 ---
export default function TimetablePage() {
  const pagerRef = useRef<PagerView>(null);
  const [weeks, setWeeks] = useState<Date[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());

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

      <View style={{height:SCREEN_HEIGHT/11, backgroundColor:'white', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'}}>
        <View style={{height:SCREEN_HEIGHT/17, width:150, backgroundColor: 'lightgrey', justifyContent: 'center', alignItems: 'center', marginLeft: 25, borderRadius: 10}}>
          <Text>aaa님의 캘린더</Text>
        </View>
        <TouchableOpacity style={{marginRight: 20, justifyContent: 'center'}}>
          <Entypo name="plus" size={36} color="black" />
        </TouchableOpacity> 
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
    </SafeAreaView>
  );
}

// --- 스타일 시트 ---
const styles = StyleSheet.create({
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
    width: (SCREEN_WIDTH-25) / 7,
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
  timetableGrid: {
    paddingLeft: 50,
  },
  hourRow: {
    height: 60, // 1시간을 60px 높이로 설정
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  hourLabel: {
    position: 'absolute',
    left: -45,
    top: -8,
    fontSize: 12,
    color: '#888',
  },
  hourLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#e0e0e0',
  },
});