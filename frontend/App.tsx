import { NavigationContainer } from "@react-navigation/native";

import { AuthProvider } from './components/AuthContext';

import AppNavigator from './components/AppNavigator';


export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer>
        <AppNavigator />
      </NavigationContainer>
    </AuthProvider>
  );
};