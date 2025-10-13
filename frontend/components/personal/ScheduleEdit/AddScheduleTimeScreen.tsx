import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Alert,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import DateTimePicker, {
  DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { Ionicons as Icon } from '@expo/vector-icons';

import { EditScheduleTimeScreenProps } from '../scheduleParamType';

// import { createSchedule } from '../scheduleApi/createScheduleApi'; 기존 api 경로
import { createSchedule } from '../../../api/scheduleApi/createScheduleApi'; // 새로운 api 경로

// TODO: 코드 분리 및 리팩토링 필요
// 이전 페이지에서 받은 일정데이터와 현재 페이지에서 입력받은 시간데이터를 토대로 서버에 api요청 하는 기능 필요함

export default function AddScheduleTimeScreen({ navigation, route } : EditScheduleTimeScreenProps ) {

  const { title: preTitle, memo: preMemo } = route.params;

  const [title, setTitle] = useState(preTitle);
  const [memo, setMemo] = useState(preMemo);

  // --- 상태(State) 관리 ---
  const [date, setDate] = useState(new Date());
  const [startTime, setStartTime] = useState(new Date('2025-01-01T09:00:00'));
  const [endTime, setEndTime] = useState(new Date('2025-01-01T10:00:00'));

  // 어떤 피커(date, startTime, endTime)를 보여줄지 관리하는 상태
  const [showPicker, setShowPicker] = useState<'none' | 'date' | 'startTime' | 'endTime'>('none');
  
  // 시작 시간과 종료 시간을 순차적으로 선택하기 위한 상태
  const [timeSelectionStep, setTimeSelectionStep] = useState<'start' | 'end'>('start');

  // --- 날짜/시간 선택 처리 함수 ---
  const onChange = (event: DateTimePickerEvent, selectedValue?: Date) => {
    // 피커를 닫습니다. (Android에서는 '취소'를 눌렀을 때도 이벤트가 발생하므로)
    setShowPicker('none');

    // 사용자가 '취소'하지 않고 날짜/시간을 선택했을 때만 로직 실행
    if (selectedValue) {
      switch (showPicker) {
        case 'date':
          setDate(selectedValue);
          break;
        case 'startTime':
          if (timeSelectionStep === 'start') {
            setStartTime(selectedValue);
            setTimeSelectionStep('end'); // 다음 단계는 종료 시간 선택
            setShowPicker('endTime'); // 바로 종료 시간 피커를 띄움
          }
          break;
        case 'endTime':
          // 시작 시간보다 이전 시간을 선택하지 못하게 하는 로직 (선택 사항)
          if (selectedValue < startTime) {
            Alert.alert("오류", "종료 시간은 시작 시간보다 빠를 수 없습니다.");
            return;
          }
          setEndTime(selectedValue);
          break;
      }
    }
  };

  // --- UI에 표시될 텍스트 포맷팅 ---
  const formatDate = (d: Date) => d.toISOString().split('T')[0].replace(/-/g, '/');
  const formatTime = (d: Date) => d.toTimeString().substring(0, 5);

  const displayDate = formatDate(date);
  const displayTime = `${formatTime(startTime)}  ${formatTime(endTime)}`;


  // --- 각 버튼을 눌렀을 때 피커를 보여주는 함수 ---
  const showDatePicker = () => setShowPicker('date');

  const showTimePicker = () => {
    setTimeSelectionStep('start'); // 항상 시작 시간부터 선택하도록 초기화
    setShowPicker('startTime');
  };
  // ㅡㅡㅡㅡ

  // createSchedule api 요청 핸들러
  const handleCreateSchedule = async () => {
    const newStartTime = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
      startTime.getHours(),     
      startTime.getMinutes(),   
      startTime.getSeconds()     
    );

    const newEndTime = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
      endTime.getHours(),     
      endTime.getMinutes(),   
      endTime.getSeconds()     
    );

    const newSchedule = {
      title,
      memo,
      startTime: newStartTime.toISOString(), // 서버가 이해할 수 있는 ISO 8601 형식으로 변환
      endTime: newEndTime.toISOString(),
    };

    try {
      const result = await createSchedule(newSchedule);
      // 성공적으로 데이터가 등록된 후의 로직 (예: '등록되었습니다' 알림창)
      alert('새로운 일정이 등록되었습니다.');
    } catch (error) {
      // 실패 시 로직 (예: '등록에 실패했습니다' 알림창)
      alert('일정 등록에 실패했습니다.');
    } finally {
      navigation.navigate("TimetableMain");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.backHeader}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="chevron-back" size={26} color="#000" />
        </TouchableOpacity>
      </View>

      <View style={styles.innerContainer}>
        <Text style={styles.title}>시간을 정할게요</Text>

        <TouchableOpacity style={styles.selectorBox} onPress={showDatePicker}>
          <Text style={styles.selectorLabel}>DAY</Text>
          <Text style={styles.selectorValue}>{displayDate}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.selectorBox} onPress={showTimePicker}>
          <Text style={styles.selectorLabel}>HOUR</Text>
          <Text style={styles.selectorValue}>{displayTime}</Text>
        </TouchableOpacity>

        <View style={styles.buttonContainer}>
            {/* 'finish' 버튼 */}
            <TouchableOpacity 
              style={styles.button} 
              onPress = {handleCreateSchedule}>

              <Text style={styles.buttonText}>finish</Text>
            </TouchableOpacity>
        </View>

        {/* --- 실제 날짜/시간 선택기 컴포넌트 --- */}
        {showPicker !== 'none' && (
          <DateTimePicker
            value={showPicker === 'date' ? date : (showPicker === 'startTime' ? startTime : endTime)}
            mode={showPicker === 'date' ? 'date' : 'time'}
            is24Hour={true}
            display="spinner" // iOS에서 휠 모양 UI, Android에서는 기본값
            onChange={onChange}
          />
        )}
      </View>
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
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginTop: 80, // 제목의 상단 여백
    marginBottom: 120, // 제목과 선택 박스 사이의 여백
  },
  selectorBox: {
    width: '100%',
    height: 70,
    backgroundColor: '#F1F3F5',
    borderRadius: 12,
    paddingHorizontal: 20,
    marginVertical: 20,
    flexDirection: 'row', // 내부 요소들을 가로로 배치
    justifyContent: 'space-between', // 양쪽 끝으로 정렬
    alignItems: 'center', // 세로 중앙 정렬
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
  buttonContainer: {
    flex: 1, // 남은 공간을 모두 차지하여 버튼을 하단에 위치시킴
    width: '40%',
    height: 35,
    justifyContent: 'flex-end', // 자식 요소를 컨테이너의 끝(하단)으로 정렬
    marginBottom: 100, // 하단 여백
  },
  button: {
    height: 35,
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
