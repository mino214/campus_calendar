import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';

import TimetableContainer from './components/personal/TimetableContainer';

export default function App() {
  return (
    <View style={styles.container}>
      <TimetableContainer />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff'
  },
});
