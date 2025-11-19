import { NavigationContainer } from "@react-navigation/native";

import { AuthProvider } from './components/AuthContext';

import AppNavigator from './components/AppNavigator';
import { useEffect, useRef } from "react";

import * as Notifications from "expo-notifications"; // 알람을 위한 
                                                     // npx expo install expo-notifications /frontend 에서 install 필요 
import { Platform } from "react-native"; 

Notifications.setNotificationHandler({
  handleNotification: async () => {
    if (Platform.OS === "ios") {
      return {
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
      } as any;
    }

    return {
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    };
  },
});


export default function App() {
  useEffect(() => {
    const requestPermissions = async () => {
      // iOS + Android 13 이상
      const { status } = await Notifications.requestPermissionsAsync();

      if (status !== "granted") {
        console.log("알림 권한 거부됨");
        return;
      }
      console.log("알림 권한 허용됨");

      // Android 채널 설정 필수
      if (Platform.OS === "android") {
        await Notifications.setNotificationChannelAsync("default", {
          name: "Default Channel",
          importance: Notifications.AndroidImportance.MAX,
          sound: "default",
          vibrationPattern: [0, 250, 250, 250],
          lightColor: "#FF231F7C",
        });
      }
    };

    requestPermissions();
  }, []);
  return (
    <AuthProvider>
      <NavigationContainer>
        <AppNavigator />
      </NavigationContainer>
    </AuthProvider>
  );
};