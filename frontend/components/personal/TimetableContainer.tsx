import { StatusBar } from 'expo-status-bar';
//frontend 디자인을 위한 react-native import.
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from "react-native-safe-area-context";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import TimetableScreen from './TimetableScreen';
import AddScheduleScreen from './ScheduleEdit/AddScheduleScreen';
import AddScheduleTimeScreen from './ScheduleEdit/AddScheduleTimeScreen';

const Stack = createNativeStackNavigator();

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

                </Stack.Navigator>
            </NavigationContainer>
        </SafeAreaProvider>
    );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fff" },
});