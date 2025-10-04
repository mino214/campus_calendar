import { StatusBar } from 'expo-status-bar';
//frontend 디자인을 위한 react-native import.
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from "react-native-safe-area-context";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

//각각 페이지 import.

// 메인 페이지
import LoginScreen from "./components/main/WelcomeScreen";
import MainPage from "./components/main/MainPage";
import MainAlert from "./components/main/MainAlert";

// 수업 검색 및 OCR 페이지
import UploadScreen from './components/personal/search-course-schedule/UploadScreen';
import SeachCourses from './components/personal/search-course-schedule/SeachCourses';
import ConfirmTimetableScreen from './components/personal/search-course-schedule/ConfirmTimeTable';
import ConfirmTimeTableFinish from './components/personal/search-course-schedule/ConfirmTimeTableFinish';

// 개인 시간표 페이지
import TimetableContainer from './components/personal/TimetableContainer';

// 친구 시간표 페이지
import FriendTimetabeleScreen from './components/friends/FriendTimetableScreen';
import FriendsList from './components/friends/FriendsList';
import AddFriend from './components/friends/AddFriends';




//페이지 추가는 이곳에.
//페이지 이동을 위한 것.
const Stack = createNativeStackNavigator();
//앱 시작 부분
export default function App() {
    return (
        <SafeAreaProvider>
              <NavigationContainer>
                <Stack.Navigator initialRouteName="Login">
                  
                  <Stack.Screen
                    name="Login"
                    component={LoginScreen}
                    options={{ headerShown: false }}
                  />

                  <Stack.Screen
                    name="MainPage"
                    component={MainPage}
                    options={{ headerShown: false }}
                  />

                  <Stack.Screen
                    name="MainAlert"
                    component={MainAlert}
                    options={{ headerShown: false }}
                  />

                  <Stack.Screen
                    name="TimetableContainer"
                    component={TimetableContainer}
                    options={{ headerShown: false }}
                  />

                  <Stack.Screen
                    name = "FriendsList"
                    component={FriendsList}
                    options={{ headerShown: false }}
                  />
                  <Stack.Screen
                    name = "AddFriend"
                    component={AddFriend}
                    options={{ headerShown: false }}
                  />

                  <Stack.Screen
                    name ="SeachCourses"
                    component={SeachCourses}
                    options={{ headerShown: false }}
                  />

                  <Stack.Screen
                    name ="UploadScreen"
                    component={UploadScreen}
                    options={{ headerShown: false }}
                  />

                  <Stack.Screen
                    name ="ConfirmTimetableScreen"
                    component={ConfirmTimetableScreen}
                    options={{ headerShown: false }}
                  />

                  <Stack.Screen
                    name ="ConfirmTimeTableFinish"
                    component={ConfirmTimeTableFinish}
                    options={{ headerShown: false }}
                  />
                  
                </Stack.Navigator>
            </NavigationContainer>
        </SafeAreaProvider>
    )
}
