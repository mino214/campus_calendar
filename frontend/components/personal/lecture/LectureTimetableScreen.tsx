import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, View, Text, Dimensions, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Entypo from '@expo/vector-icons/Entypo';

import LectureGridTimetable from './LectureGridTimetable';
import { Ionicons as Icon, Ionicons } from '@expo/vector-icons';

const SCREEN_WIDTH = Dimensions.get('screen').width;
const SCREEN_HEIGHT = Dimensions.get('screen').height;
const DAY_LABELS = ['월', '화', '수', '목', '금', '토', '일'];

// --- 한 주의 날짜와 시간표를 렌더링하는 컴포넌트 ---
const WeekView = () => (
  <View style={styles.weekContainer}>

    <View style={styles.header}>
      {DAY_LABELS.map((label) => (
        <View key={label} style={styles.dayHeader}>
          <Text style={styles.dayLabel}>{label}</Text>
        </View>
      ))}
    </View>

    <LectureGridTimetable />
  </View>
);

// 시간표 메인 페이지
export default function LectureTimetableScreen({ navigation }: any) {

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerContainer}>
        <View style={styles.backHeader}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Icon name="chevron-back" size={26} color="#000" />
          </TouchableOpacity>
        </View>

        <View style={styles.topHeader}>
          <View style={styles.userBox}>
            <Text style={styles.userNameText}>
              수업 시간표
            </Text>
          </View>

          <View style={styles.actionIcons}>
            <TouchableOpacity
              style={[styles.iconButton, styles.plusIcon]}
              onPress={() => navigation.navigate("AddLecture")}>
              <Entypo name="plus" size={32} color="black" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
      
      <WeekView />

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
  headerContainer: {
    width: '100%',
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  topHeader: {
    height: SCREEN_HEIGHT / 11,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  backHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 6,
    paddingVertical: 4,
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
//   shadowOffset: { width: 0, height: 3 },
//   shadowRadius: 6,
// },

// userImg: {
//   width: 32,
//   height: 32,
//   borderRadius: 16,
//   marginRight: 10,
// },

// userNameText: {
//   fontSize: 14,
//   fontWeight: "600",
// },
// });
