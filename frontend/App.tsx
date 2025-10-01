import { StatusBar } from 'expo-status-bar';
//frontend 디자인을 위한 react-native import.
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from "react-native-safe-area-context";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
//각각 페이지 import.
import LoginScreen from "./components/main/WelcomeScreen";
import MainPage from "./components/main/MainPage";
import MainAlert from "./components/main/MainAlert";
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
                </Stack.Navigator>
            </NavigationContainer>
        </SafeAreaProvider>
    )
}
