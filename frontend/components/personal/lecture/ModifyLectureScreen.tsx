import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Alert,
  StatusBar,
  TextInput,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import DateTimePicker, {
  DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { Ionicons as Icon } from '@expo/vector-icons';

import { EditLectureScreenProp } from '../scheduleParamType';
import { updateLecture } from '../../../api/scheduleApi/lecture/updateLectureApi';
import { deleteLecture } from '../../../api/scheduleApi/lecture/deleteLectureApi';

// TODO: 코드 분리 및 리팩토링 필요
// 이전 페이지에서 받은 일정데이터와 현재 페이지에서 입력받은 시간데이터를 토대로 서버에 api요청 하는 기능 필요함

export default function ModifyLectureScreen({ navigation, route } : EditLectureScreenProp ) {

  const { 
    id, title: preTitle, memo: preMemo, 
    startTime: preStartTime, endTime: preEndTime,
    dayOfWeek: preDayIndex
  } = route.params;

  // "hh:mi" 형식의 문자열을 Date 객체로 변환하는 함수
  const parseTimeString = (timeString: string): Date => {
    const [hours, minutes] = timeString.split(':').map(Number);
    const date = new Date('2025-01-01T00:00:00');
    date.setHours(hours, minutes, 0, 0);
    return date;
  };

  const [title, setTitle] = useState(preTitle);
  const [memo, setMemo] = useState(preMemo);
  const [selectedDayIndex, setSelectedDayIndex] = useState(preDayIndex);

  // --- 상태(State) 관리 ---
  const [startTime, setStartTime] = useState(parseTimeString(preStartTime));
  const [endTime, setEndTime] = useState(parseTimeString(preEndTime));

  // 어떤 피커(date, startTime, endTime)를 보여줄지 관리하는 상태
  const [showPicker, setShowPicker] = useState<'none' | 'startTime' | 'endTime'>('none');
  const [timeSelectionStep, setTimeSelectionStep] = useState<'start' | 'end'>('start');
  const [isDayModalVisible, setDayModalVisible] = useState(false);

  const DAY_OPTIONS = ['월', '화', '수', '목', '금', '토', '일'];

  const selectedDayLabel =
    selectedDayIndex !== null ? DAY_OPTIONS[selectedDayIndex] : '요일을 선택하세요';

  // --- 날짜/시간 선택 처리 함수 ---
  const onChange = (event: DateTimePickerEvent, selectedValue?: Date) => {
    const currentPicker = showPicker;
    // 피커를 닫습니다. (Android에서는 '취소'를 눌렀을 때도 이벤트가 발생하므로)
    setShowPicker('none');

    // 사용자가 '취소'하지 않고 날짜/시간을 선택했을 때만 로직 실행
    if (selectedValue) {
      switch (currentPicker) {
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
  const formatTime = (d: Date) => d.toTimeString().substring(0, 5);

  const displayTime = `${formatTime(startTime)}  ${formatTime(endTime)}`;


  // --- 각 버튼을 눌렀을 때 피커를 보여주는 함수 ---
  const showTimePicker = () => {
    setTimeSelectionStep('start'); // 항상 시작 시간부터 선택하도록 초기화
    setShowPicker('startTime');
  };

  const handleSelectDay = (index: number) => {
    setSelectedDayIndex(index);
    setDayModalVisible(false);
  };

  // createSchedule api 요청 핸들러
  const handleUpdateLecture = async () => {
    if (!title.trim()) {
      Alert.alert('알림', '수업 이름을 입력해주세요.');
      return;
    }

    if (selectedDayIndex === null) {
      Alert.alert('알림', '요일을 선택해주세요.');
      return;
    }

    const payload = {
      title: title.trim(),
      memo: memo.trim(),
      startTime: formatTime(startTime),
      endTime: formatTime(endTime),
      dayOfWeek: selectedDayIndex,
    };

    try {
      await updateLecture(id, payload);
      Alert.alert('완료', '수업이 수정되었습니다.');
      navigation.replace("Lecture");
    } catch (error) {
      Alert.alert('에러', '수업 수정에 실패했습니다.');
    }
  };

  const handleDeleteLecture = async () => {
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
            await deleteLecture(id);
            // 성공 알림창도 Alert.alert로 띄웁니다.
            Alert.alert("성공", "일정이 삭제되었습니다.");
          } catch (error) {
            // 실패 알림창도 Alert.alert로 띄웁니다.
            Alert.alert("오류", "일정 삭제에 실패했습니다.");
          } finally {
            navigation.replace('Lecture');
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

      <View style={styles.innerContainer}>
        <Text style={styles.title}>수업을 수정할게요</Text>

        <TextInput
          style={styles.input}
          placeholder="수업 이름 입력"
          placeholderTextColor="#C1C7CD"
          value={title}
          onChangeText={setTitle}
        />

        <TextInput
          style={[styles.input, styles.memoInput]}
          placeholder="수업 설명을 작성하세요"
          placeholderTextColor="#C1C7CD"
          value={memo}
          onChangeText={setMemo}
          multiline
        />

        <TouchableOpacity style={styles.selectorBox} onPress={() => setDayModalVisible(true)}>
          <Text style={styles.selectorLabel}>DAY OF WEEK</Text>
          <Text style={styles.selectorValue}>{selectedDayLabel}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.selectorBox} onPress={showTimePicker}>
          <Text style={styles.selectorLabel}>TIME</Text>
          <Text style={styles.selectorValue}>{displayTime}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.uploadHint} onPress={handleDeleteLecture}>
          <Text style={styles.uploadHintText}>삭제하기</Text>
        </TouchableOpacity>

        <View style={styles.buttonContainer}>
            {/* 'finish' 버튼 */}
            <TouchableOpacity 
              style={styles.button} 
              onPress = {handleUpdateLecture}>

              <Text style={styles.buttonText}>finish</Text>
            </TouchableOpacity>
        </View>

        {/* --- 실제 날짜/시간 선택기 컴포넌트 --- */}
        {showPicker !== 'none' && (
          <DateTimePicker
            value={showPicker === 'startTime' ? startTime : endTime}
            mode="time"
            is24Hour={true}
            display="spinner" // iOS에서 휠 모양 UI, Android에서는 기본값
            onChange={onChange}
          />
        )}

        <Modal
          visible={isDayModalVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setDayModalVisible(false)}
        >
          <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setDayModalVisible(false)}>
            <View style={styles.modalContent}>
              {DAY_OPTIONS.map((label, index) => (
                <TouchableOpacity
                  key={label}
                  style={[
                    styles.dayOption,
                    selectedDayIndex === index && styles.dayOptionSelected
                  ]}
                  onPress={() => handleSelectDay(index)}
                >
                  <Text style={[
                    styles.dayOptionText,
                    selectedDayIndex === index && styles.dayOptionTextSelected
                  ]}>
                    {label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </TouchableOpacity>
        </Modal>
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
    marginTop: 40,
    marginBottom: 60,
  },
  input: {
    width: '100%',
    height: 60,
    backgroundColor: '#F1F3F5',
    borderRadius: 12,
    paddingHorizontal: 20,
    marginBottom: 18,
    fontSize: 16,
    color: '#111',
  },
  memoInput: {
    height: 120,
    paddingTop: 16,
    textAlignVertical: 'top',
  },
  selectorBox: {
    width: '100%',
    height: 70,
    backgroundColor: '#F1F3F5',
    borderRadius: 12,
    paddingHorizontal: 20,
    marginVertical: 12,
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
  uploadHint: {
    marginTop: 12,
    marginBottom: 20,
  },
  uploadHintText: {
    fontSize: 14,
    color: '#7A7A7A',
    textDecorationLine: 'underline',
  },
  buttonContainer: {
    flex: 1, // 남은 공간을 모두 차지하여 버튼을 하단에 위치시킴
    width: '40%',
    height: 35,
    justifyContent: 'flex-end', // 자식 요소를 컨테이너의 끝(하단)으로 정렬
    marginBottom: 40, // 하단 여백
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '70%',
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingVertical: 16,
  },
  dayOption: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  dayOptionSelected: {
    backgroundColor: '#EAF2FF',
  },
  dayOptionText: {
    fontSize: 16,
    color: '#111',
  },
  dayOptionTextSelected: {
    color: '#1B63F1',
    fontWeight: '600',
  },
});
