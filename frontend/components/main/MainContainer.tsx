import { useEffect, useState } from 'react';
import { SafeAreaProvider } from "react-native-safe-area-context";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

// 메인 페이지
import LoginScreen from "./LoginScreen";
import MainPage from "../main/MainPage";
import MainAlert from "../main/MainAlert";

// 수업 검색 및 OCR 페이지
import UploadScreen from '../personal/search-course-schedule/UploadScreen';
import SeachCourses from '../personal/search-course-schedule/SeachCourses';
import ConfirmTimetableScreen from '../personal/search-course-schedule/ConfirmTimeTable';
import ConfirmTimeTableFinish from '../personal/search-course-schedule/ConfirmTimeTableFinish';

// 개인 시간표 페이지
import TimetableContainer from '../personal/TimetableContainer';

// 친구 시간표 페이지
import FriendsList from '../friends/FriendsList';
import AddFriendsScreen from '../friends/AddFriends';

// 그룹 페이지
import GroupMain from '../group/GroupMain';
import GroupDetailPage from '../group/GroupDetailPage';
import GroupMembersPage from '../group/GroupMembersPage';
import GroupBoardPage from '../group/GroupBoardPage';
import GroupAlertPage from '../group/GroupAlertPage';
import GroupAlertMakePage from '../group/GroupAlertMakePage';

// 그룹 생성 관련
import GroupMakePage1 from '../group/GroupMakePage1';
import GroupMakePage2 from '../group/GroupMakePage2';
import GroupMakePage3 from '../group/GroupMakePage3';

// 그룹 수정 페이지
import GroupFix from '../group/GroupFix';

// 더보기 페이지
import SeeMorePage from '../seemore/SeeMorePage';

//페이지 추가는 이곳에.
//페이지 이동을 위한 것.
const Stack = createNativeStackNavigator();
//앱 시작 부분
export default function MainContainer() {

  return (
    <SafeAreaProvider>
        <Stack.Navigator initialRouteName="MainPage">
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
            component={AddFriendsScreen}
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

          <Stack.Screen
            name = "SeeMorePage"
            component = {SeeMorePage}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name = "GroupMain"
            component = {GroupMain}
            options={{ headerShown: false}}
          />

          <Stack.Screen
            name = "GroupDetailPage"
            component = {GroupDetailPage}
            options={{headerShown: false}}
          />

          <Stack.Screen
            name = "GroupMembersPage"
            component = {GroupMembersPage}
            options={{headerShown: false}}
          />

          <Stack.Screen
            name = "GroupBoardPage"
            component= {GroupBoardPage}
            options={{headerShown:false}}
          />

          <Stack.Screen
             name = "GroupAlertPage"
             component= {GroupAlertPage}
             options={{headerShown:false}}
          />

          <Stack.Screen
            name = "GroupAlertMakePage"
            component = {GroupAlertMakePage}
            options={{headerShown:false}}
          />

          <Stack.Screen
            name = "GroupMakePage1"
            component = {GroupMakePage1}
            options = {{headerShown: false}}
          />

          <Stack.Screen
            name = "GroupMakePage2"
            component = {GroupMakePage2}
            options = {{headerShown: false}}
          />

          <Stack.Screen
            name = "GroupMakePage3"
            component = {GroupMakePage3}
            options= {{headerShown: false}}
          />

          <Stack.Screen
            name = "GroupFix"
            component = {GroupFix}
            options= {{headerShown: false}}
          />
                  
        </Stack.Navigator>
    </SafeAreaProvider>
  )
}
