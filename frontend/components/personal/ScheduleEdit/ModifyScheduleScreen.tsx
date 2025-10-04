import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  StatusBar,
  Keyboard,
  TouchableWithoutFeedback,
} from 'react-native';
import DateTimePicker, {
  DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons as Icon } from '@expo/vector-icons';

import { EditScheduleScreenProps } from '../scheduleParamType';

export default function ModifyScheduleScreen( { navigation, route } : EditScheduleScreenProps) {
  const { id, name:names, location } = route.params;
  // --- 상태(State) 관리 ---
  // 텍스트 입력 상태
  const [name, setName] = useState('일정 이름 입력');
  const [content, setContent] = useState('일정 내용을 알려주세요.');

  // 날짜 및 시간 선택 상태
  const [date, setDate] = useState(new Date());
  const [startTime, setStartTime] = useState(new Date('2025-01-01T09:00:00'));
  const [endTime, setEndTime] = useState(new Date('2025-01-01T10:00:00'));
  
  const [showPicker, setShowPicker] = useState<'none' | 'date' | 'startTime' | 'endTime'>('none');
  const [timeSelectionStep, setTimeSelectionStep] = useState<'start' | 'end'>('start');

   // 1. 사용자가 'DAY'에서 선택한 날짜(date)를 기반으로 새 Date 객체 생성
                    // const newStartTime = new Date(date);
                    // // 2. 시간 선택기(selectedValue)에서 '시간' 정보만 가져와서 설정
                    // newStartTime.setHours(selectedValue.getHours());
                    // // 3. 시간 선택기(selectedValue)에서 '분' 정보만 가져와서 설정
                    // newStartTime.setMinutes(selectedValue.getMinutes());

  // --- 날짜/시간 선택 로직 (이전 코드와 동일) ---
  const onChange = (event: DateTimePickerEvent, selectedValue?: Date) => {
    setShowPicker('none');
    if (selectedValue) {
      switch (showPicker) {
        case 'date':
          setDate(selectedValue);
          break;
        case 'startTime':
          if (timeSelectionStep === 'start') {
            setStartTime(selectedValue);
            setTimeSelectionStep('end');
            setShowPicker('endTime');
          }
          break;
        case 'endTime':
          if (selectedValue < startTime) {
            Alert.alert("오류", "종료 시간은 시작 시간보다 빠를 수 없습니다.");
            return;
          }
          setEndTime(selectedValue);
          break;
      }
    }
  };

  // --- UI 표시용 텍스트 포맷팅 ---
  const formatDate = (d: Date) => d.toISOString().split('T')[0].replace(/-/g, '/');
  const formatTime = (d: Date) => d.toTimeString().substring(0, 5);
  const displayDate = formatDate(date);
  const displayTime = `${formatTime(startTime)}  ${formatTime(endTime)}`;

  // --- 피커를 보여주는 함수 ---
  const showDatePicker = () => setShowPicker('date');
  const showTimePicker = () => {
    setTimeSelectionStep('start');
    setShowPicker('startTime');
  };


  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.backHeader}>
        <TouchableOpacity onPress={() => navigation.replace('TimetableMain')}>
          <Icon name="chevron-back" size={26} color="#000" />
        </TouchableOpacity>
      </View>

      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.innerContainer}>

          <Text style={styles.title}>일정을 변경할게요</Text>

          <TextInput
            style={styles.input}
            value={names? names : name}
            onChangeText={setName}
          />
          <TextInput
            style={[styles.input, styles.multilineInput]}
            value={location? location : content}
            onChangeText={setContent}
            multiline
            textAlignVertical="top"
          />

          <TouchableOpacity style={styles.selectorBox} onPress={showDatePicker}>
            <Text style={styles.selectorLabel}>DAY</Text>
            <Text style={styles.selectorValue}>{displayDate}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.selectorBox} onPress={showTimePicker}>
            <Text style={styles.selectorLabel}>HOUR</Text>
            <Text style={styles.selectorValue}>{displayTime}</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.replace('TimetableMain')}>
            <Text style={styles.deleteButtonText}>삭제하기</Text>
          </TouchableOpacity>

          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.button} onPress={() => navigation.replace('TimetableMain')}>
              <Text style={styles.buttonText}>finish</Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableWithoutFeedback>

      {/* --- 실제 날짜/시간 선택기 컴포넌트 --- */}
      {showPicker !== 'none' && (
        <DateTimePicker
          value={showPicker === 'date' ? date : (showPicker === 'startTime' ? startTime : endTime)}
          mode={showPicker === 'date' ? 'date' : 'time'}
          is24Hour={true}
          display="spinner"
          onChange={onChange}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  backHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderBottomWidth: 0,
    borderBottomColor: "#eee",
  },
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  innerContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 30,
    marginBottom: 60
  },
  input: {
    width: '100%',
    height: 55,
    backgroundColor: '#F1F3F5',
    borderRadius: 12,
    paddingHorizontal: 15,
    fontSize: 16,
    marginBottom: 15,
  },
  multilineInput: {
    height: 120,
    paddingTop: 15,
    marginBottom: 30
  },
  selectorBox: {
    width: '100%',
    height: 55,
    backgroundColor: '#F1F3F5',
    borderRadius: 12,
    paddingHorizontal: 20,
    marginBottom: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  selectorLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333333',
  },
  selectorValue: {
    fontSize: 16,
    color: '#333333',
  },
  deleteButtonText: {
    fontSize: 14,
    color: '#868E96',
    textAlign: 'center',
    textDecorationLine: 'underline',
    marginTop: 10,
  },
  buttonContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: 40,
  },
  button: {
    width: '100%',
    height: 55,
    backgroundColor: '#007AFF',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
});
