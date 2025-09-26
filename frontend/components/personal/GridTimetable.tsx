import React from 'react';
import { StyleSheet, View, Text, ScrollView, Dimensions } from 'react-native';

// 화면의 너비를 가져옵니다.
const { width: screenWidth } = Dimensions.get('screen');

// 각 수업 항목의 타입을 정의합니다.
interface ClassItem {
  id: number;
  name: string;
  location: string;
  day: number; // 0: 월요일, 1: 화요일, ..., 4: 금요일
  startTime: number; // 예: 9.5는 9시 30분
  endTime: number;
  color: string;
}


// 이미지에 보이는 시간표 데이터 예시입니다.
const timeTableData: ClassItem[] = [
  { id: 1, name: '캡스톤디자인(I)', location: '미래융합정보관 (225)', day: 0, startTime: 9, endTime: 12, color: '#FF7D7D' },
  { id: 2, name: '웹프레임워크', location: '미래융합정보관 (216)', day: 0, startTime: 13, endTime: 15, color: '#FFC175' },
  { id: 3, name: '모바일프로그래밍', location: '미래융합정보관 (216)', day: 0, startTime: 15, endTime: 17, color: '#97E492' },
  { id: 4, name: '데이터베이스 시스템', location: '미래융합정보관 (225)', day: 1, startTime: 15, endTime: 18, color: '#88D2D2' },
  { id: 5, name: '컴퓨터네트워크', location: '미래융합정보관 (216)', day: 2, startTime: 10, endTime: 12, color: '#82A3E3' },
  { id: 6, name: '컴퓨터네트워크', location: '미래융합정보관 (216)', day: 3, startTime: 9, endTime: 12, color: '#82A3E3' },
  { id: 7, name: '모바일프로그래밍', location: '미래융합정보관 (216)', day: 3, startTime: 13, endTime: 15, color: '#97E492' },
  { id: 8, name: '웹프레임워크', location: '미래융합정보관 (216)', day: 3, startTime: 15, endTime: 17, color: '#FFC175' },
  { id: 9, name: '자유와정의', location: '종합강의동 (232)', day: 3, startTime: 17, endTime: 19, color: '#FFB28D' },
  { id: 10, name: '기초영어', location: '강의실정보(충주) (001)', day: 5, startTime: 19, endTime: 21, color: '#C6A5E3' },
];

// 시간표 레이아웃에 사용될 상수들입니다.
const HOUR_HEIGHT = 60; // 1시간의 높이
const TIME_LABEL_WIDTH = 25; // 좌측 시간 표시 영역의 너비
const DAYS = ['월', '화', '수', '목', '금', '토', '일'];
const START_HOUR = 9; // 시간표 시작 시간
const END_HOUR = 21; // 시간표 종료 시간

export default function GridTimetable({startDate} : {startDate : Date}) {

  // 좌측에 시간(9시 ~ 21시)을 렌더링하는 함수
  const renderTimeLabels = () => {
    const labels = [];
    for (let i = START_HOUR; i <= END_HOUR; i++) {
      labels.push(
        <View key={`time-${i}`} style={styles.timeLabel}>
          <Text style={styles.timeText}>{i}</Text>
        </View>
      );
    }
    return labels;
  };

  // 수업 블록을 렌더링하는 함수
  const renderClassBlocks = () => {
    // 요일(월~금) 컬럼의 너비를 계산합니다.
    const dayColumnWidth = (screenWidth - TIME_LABEL_WIDTH) / DAYS.length;

    return timeTableData.map((item) => {
      const duration = item.endTime - item.startTime;
      const top = (item.startTime - START_HOUR) * HOUR_HEIGHT;
      const left = item.day * dayColumnWidth;
      const height = duration * HOUR_HEIGHT;

      return (
        <View
          key={item.id}
          style={[
            styles.classBlock,
            {
              top,
              left,
              height,
              width: dayColumnWidth - 2, // 블록 간 간격을 위해 2px 뺌
              backgroundColor: item.color,
            },
          ]}
        >
          <Text style={styles.classNameText} numberOfLines={3}>{item.name}</Text>
          <Text style={styles.classLocationText} numberOfLines={3}>{item.location}</Text>
        </View>
      );
    });
  };

  return (
    <View style={styles.container}>
      {/* <View style={{width: screenWidth, height:100, backgroundColor: 'grey'}} /> */}

      {/* 상단 요일 헤더 */}
      {/* <View style={styles.header}>
        <View style={{ width: TIME_LABEL_WIDTH }} />
        {DAYS.map((day) => (
          <View key={day} style={styles.dayHeader}>
            <Text style={styles.dayHeaderText}>{day}</Text>
          </View>
        ))}
      </View> */}

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.body}>
          {/* 좌측 시간 표시 영역 */}
          <View style={styles.timeColumn}>{renderTimeLabels()}</View>

          {/* 수업 블록과 그리드 라인이 표시될 메인 영역 */}
          <View style={styles.gridContainer}>
            {/* 가로선 */}
            {Array.from({ length: END_HOUR - START_HOUR + 1 }).map((_, i) => (
              <View
                key={`line-${i}`}
                style={[styles.horizontalLine, { top: i * HOUR_HEIGHT }]}
              />
            ))}
            {renderClassBlocks()}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  dayHeader: {
    flex: 1,
    padding: 10,
    alignItems: 'center',
  },
  dayHeaderText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  body: {
    flexDirection: 'row',
  },
  timeColumn: {
    width: TIME_LABEL_WIDTH,
    paddingHorizontal: 5,
  },
  timeLabel: {
    height: HOUR_HEIGHT,
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  timeText: {
    fontSize: 12,
    color: '#888',
  },
  gridContainer: {
    flex: 1,
    position: 'relative', // 자식 요소의 absolute 포지셔닝을 위해 필요
  },
  classBlock: {
    position: 'absolute',
    borderRadius: 8,
    padding: 6,
    margin: 1,
    justifyContent: 'space-between',
  },
  classNameText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#fff',
  },
  classLocationText: {
    fontSize: 11,
    color: '#fff',
  },
  horizontalLine: {
    position: 'absolute',
    width: '100%',
    height: 1,
    backgroundColor: '#f0f0f0',
  },
});