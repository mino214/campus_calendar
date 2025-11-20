import { StatusBar } from 'expo-status-bar';
//frontend 디자인을 위한 react-native import.
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from "react-native-safe-area-context";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { ScheduleParamList } from './scheduleParamType';

import TimetableScreen from './TimetableScreen';
import AddScheduleScreen from './ScheduleEdit/AddScheduleScreen';
import AddScheduleTimeScreen from './ScheduleEdit/AddScheduleTimeScreen';
import ModifyScheduleScreen from './ScheduleEdit/ModifyScheduleScreen';

import LectureTimetableScreen from './lecture/LectureTimetableScreen';
import AddLectureScreen from './lecture/AddLectureScreen';
import ModifyLectureScreen from './lecture/ModifyLectureScreen';
import LectureImgUploadScreen from './lecture/LectureImgUploadScreen';
import AddLectureBulkScreen from './lecture/AddLectureBulkScreen';

// TODO: 코드 분리 및 리팩토링 필요, 지금 뒤로가기가 안되서 일단 네비게이션 바 빨리 만들겠음
// 초기 시간표 불러올때 0.1초 틈이 있기에 캐시로 사용자 기기에 저장하는 기능이 필요함



const Stack = createNativeStackNavigator<ScheduleParamList>();

//앱 시작 부분
export default function TimetableContainer() {
  return (
    <Stack.Navigator initialRouteName="TimetableMain">

      <Stack.Screen
        name="TimetableMain"
        component={TimetableScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="AddSchedule"
        component={AddScheduleScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="AddScheduleTime"
        component={AddScheduleTimeScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="ModifySchedule"
        component={ModifyScheduleScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="Lecture"
        component={LectureTimetableScreen}
        options={{ headerShown: false }}
      />
      
      <Stack.Screen
        name="ModifyLecture"
        component={ModifyLectureScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="AddLecture"
        component={AddLectureScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="UploadLectureImg"
        component={LectureImgUploadScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="AddLectureBulk"
        component={AddLectureBulkScreen}
        options={{ headerShown: false }}
      />

    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fff" },
});