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

// 구형 경로
// import { EditScheduleScreenProps } from '../scheduleParamType';
// import { updateSchedule } from '../scheduleApi/updateScheduleApi';
// import { deleteSchedule } from '../scheduleApi/deleteSchedule';

import { EditScheduleScreenProps } from '../../..//navigation/types';
import { updateSchedule } from '../../../api/scheduleApi/updateScheduleApi';
import { deleteSchedule } from '../../../api/scheduleApi/deleteSchedule';  

export default function ModifyScheduleScreen( { navigation, route } : EditScheduleScreenProps) {
  const { id, title: preTitle, memo: preMemo, startTime: preStartTime, endTime: preEndTime } = route.params;
  // --- 상태(State) 관리 ---
  // 텍스트 입력 상태
  const [title, setTitle] = useState(preTitle);
  const [memo, setMemo] = useState(preMemo);

  // 날짜 및 시간 선택 상태
  // startTime과 endTime 은 입력받은 시간만 적용되며, 날짜는 의미없는 날짜가 저장됨
  const [date, setDate] = useState(new Date(preStartTime));
  const [startTime, setStartTime] = useState(new Date(preStartTime));
  const [endTime, setEndTime] = useState(new Date(preEndTime));
  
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
          // 그냥 입력안하고 cancle하는 경우
          if (selectedValue === endTime) {
            return;
          }

          // startTime이 더 나중 시간일 경우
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

  // updateSchedule api요청 핸들러
  const handleUpdateSchedule = async () => {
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

    const updatedData = {
      title,
      memo,
      startTime: newStartTime.toISOString(),
      endTime: newEndTime.toISOString(),
    };

    try {
      await updateSchedule(id, updatedData);
      alert('일정이 성공적으로 수정되었습니다.');
    } catch (error) {
      alert('일정 수정에 실패했습니다.');
    } finally {
      navigation.replace('TimetableMain');
    }
  };

   // '삭제' 버튼 클릭 시 실행될 이벤트 핸들러
  const handleDeleteSchedule = async () => {
    Alert.alert(
    "일정 삭제", // 대화상자 제목
    "정말로 이 일정을 삭제하시겠습니까?", // 대화상자 내용
    [
      // 2. 버튼 배열
      {
        text: "취소",
        style: "cancel"
      },
      { 
        text: "삭제", 
        onPress: async () => { // '삭제' 버튼을 눌렀을 때 실행될 로직
          try {
            await deleteSchedule(id);
            // 성공 알림창도 Alert.alert로 띄웁니다.
            Alert.alert("성공", "일정이 삭제되었습니다.");
          } catch (error) {
            // 실패 알림창도 Alert.alert로 띄웁니다.
            Alert.alert("오류", "일정 삭제에 실패했습니다.");
          } finally {
            navigation.replace('TimetableMain');
          }
        },
        style: "destructive" // iOS에서 버튼 텍스트가 빨간색으로 표시됨
      }
    ]
  );
  };


  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.backHeader}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="chevron-back" size={26} color="#000" />
        </TouchableOpacity>
      </View>

      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.innerContainer}>

          <Text style={styles.title}>일정을 변경할게요</Text>

          <TextInput
            style={styles.input}
            value={title}
            onChangeText={setTitle}
          />
          <TextInput
            style={[styles.input, styles.multilineInput]}
            value={memo || "일정 내용을 입력해주세요"}
            onChangeText={setMemo}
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

          <TouchableOpacity onPress={handleDeleteSchedule}>
            <Text style={styles.deleteButtonText}>삭제하기</Text>
          </TouchableOpacity>

          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.button} onPress={handleUpdateSchedule}>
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
    marginBottom: 80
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
    marginBottom: 50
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
