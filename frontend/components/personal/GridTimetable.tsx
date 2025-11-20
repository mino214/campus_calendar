import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, ScrollView, Dimensions, TouchableOpacity, ActivityIndicator } from 'react-native';
import { fetchWeeklySchedule, ScheduleItem } from '../../api/scheduleApi/getScheduleApi';

import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { differenceInMinutes } from 'date-fns';

// import { fetchWeeklySchedule, ScheduleItem } from './scheduleApi/getScheduleApi';
// import { ScheduleParamList } from './scheduleParamType';
import { ScheduleParamList} from '../../navigation/types';

// import { fetchWeeklySchedule} from '../../api/scheduleApi';
// import type { ScheduleItem } from '../../api/types';

//import { fetchWeeklySchedule} from '../../api/scheduleApi';
//import type { ScheduleItem } from '../../api/types';

// TODO: 코드 분리 및 리팩토링 필요

// 화면의 너비를 가져옵니다.
const { width: screenWidth } = Dimensions.get('screen');

// 시간표 레이아웃에 사용될 상수들입니다.
const HOUR_HEIGHT = 60; // 1시간의 높이
const TIME_LABEL_WIDTH = 25; // 좌측 시간 표시 영역의 너비
const DAYS = ['월', '화', '수', '목', '금', '토', '일'];
const START_HOUR = 8; // 시간표 시작 시간
const END_HOUR = 22; // 시간표 종료 시간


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

export default function GridTimetable({startDate} : {startDate:Date}) {
  //    타입을 지정해주면 navigate 함수의 자동완성 기능이 활성화됩니다.
  const navigation = useNavigation<NativeStackNavigationProp<ScheduleParamList>>();

  const [scheduleData, setScheduleData] = useState<ScheduleItem[]>([]); // 데이터 저장
  const [isLoading, setIsLoading] = useState<boolean>(true);            // 로딩 상태
  const [error, setError] = useState<string | null>(null);              // 에러 상태
  

  // useEffect를 사용하여 컴포넌트가 처음 렌더링될 때 데이터를 가져옵니다.
  useEffect(() => {
    // 데이터를 로드하는 비동기 함수를 정의합니다.
    const loadScheduleData = async () => {
      try {
        // API 함수를 호출하고 데이터를 기다립니다.
        const data = await fetchWeeklySchedule(startDate);
        // 성공 시, 받아온 데이터로 상태를 업데이트합니다.
        setScheduleData(data);
      } catch (err) {
        // 실패 시, 에러 상태를 업데이트합니다.
        setError('시간표를 불러오는 데 실패했습니다. 다시 시도해주세요.');
      } finally {
        // 성공하든 실패하든, 로딩 상태를 false로 변경합니다.
        setIsLoading(false);
      }
    };

    // 위에서 정의한 함수를 즉시 호출합니다.
    loadScheduleData();
  }, []); // 의존성 배열을 빈 배열로 두어, 최초 1회만 실행되도록 합니다.


  // 수업 블록을 렌더링하는 함수
  const renderClassBlocks = () => {
    // 요일(월~금) 컬럼의 너비를 계산합니다.
    const dayColumnWidth = (screenWidth - TIME_LABEL_WIDTH) / DAYS.length;

    return scheduleData.map((item) => {
      // console.log('item :', item.id, ' ', item);
      const { 
        type, id, title, memo, dayOfWeek, 
        startTime, endTime
      } = item;

      // console.log('starttime', id, ' ', startTime);

      const newStartTime = new Date(startTime);
      const newEndTime = new Date(endTime);
  
      // 시간표 시작라인(9시) 부터 일정시작시간 까지의 분 차이 
      const minDifference = (newStartTime.getHours() - START_HOUR) * 60 + newStartTime.getMinutes();

      const duration = differenceInMinutes(newEndTime, newStartTime);
      const top = minDifference * (HOUR_HEIGHT/60);
      const left = dayOfWeek * dayColumnWidth;
      const height = duration * (HOUR_HEIGHT/60);

      if (isLoading) {
          return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
              <ActivityIndicator size="large" />
            </View>
          );
        }

      return (
        <TouchableOpacity key={type === 'personal' ? id : id+Date.now()} 
          onPress={type === 'personal' ? () => navigation.navigate('ModifySchedule', {
            id: id,
            title: title,
            memo: memo,
            startTime : startTime,
            endTime : endTime
          }) : undefined}
          activeOpacity={type === 'personal' ? 0.2 : 1}
        >
          <View
            style={[
              styles.classBlock, {
                top,
                left,
                height,
                width: dayColumnWidth - 2, // 블록 간 간격을 위해 2px 뺌
                // backgroundColor: 'lightgrey',
                backgroundColor: '#4dabf7', // 파란색 배경
              }
            ]}>
            <View style={styles.classTextContainer}>
              <Text
                style={styles.classNameText}
                numberOfLines={3}
                ellipsizeMode="tail"
              >
                {title}
              </Text>
              <Text
                style={styles.classLocationText}
                numberOfLines={3}
                ellipsizeMode="tail"
              >
                {memo}
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      )
    });
  };


  return (
    <View style={styles.container}>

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
    // justifyContent: 'space-between',
    overflow: 'hidden'
  },
  classTextContainer: {
    flex: 1,
    justifyContent: 'flex-start',
  },
  classNameText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#fff',
  },
  classLocationText: {
    fontSize: 11,
    color: '#fff',
    marginTop: 4,
  },
  horizontalLine: {
    position: 'absolute',
    width: '100%',
    height: 1,
    backgroundColor: '#f0f0f0',
  },
});