import { StatusBar } from 'expo-status-bar';
//frontend 디자인을 위한 react-native import.
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from "react-native-safe-area-context";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import TimetableScreen from './TimetableScreen';
import AddScheduleScreen from './ScheduleEdit/AddScheduleScreen';
import AddScheduleTimeScreen from './ScheduleEdit/AddScheduleTimeScreen';
import ModifyScheduleScreen from './ScheduleEdit/ModifyScheduleScreen';
import { ScheduleParamList } from './scheduleParamType';

// TODO: 코드 분리 및 리팩토링 필요
// 초기 시간표 불러올때 0.1초 틈이 있기에 캐시로 사용자 기기에 저장하는 기능이 필요함



const Stack = createNativeStackNavigator<ScheduleParamList>();

//앱 시작 부분
export default function TimetableContainer() {
    return (
        <SafeAreaProvider style={styles.safe}>
              <NavigationContainer>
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

                </Stack.Navigator>
            </NavigationContainer>
        </SafeAreaProvider>
    );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fff" },
});