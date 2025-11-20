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
  FlatList,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import DateTimePicker, {
  DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { Ionicons as Icon } from '@expo/vector-icons';

import { AddLectureBulkScreenProp } from '../scheduleParamType';
import { createLecturesBulk, PostLectureBulk } from '../../../api/scheduleApi/lecture/createLecturesBulkApi';

interface LectureItem {
  id: string;
  title: string;
  memo: string;
  startTime: string;
  endTime: string;
  dayOfWeek: number;
  dayLabel: string;
}

const DAY_LABELS = ['월', '화', '수', '목', '금', '토', '일'];
const DAY_TO_INDEX: { [key: string]: number } = {
  '월': 0,
  '화': 1,
  '수': 2,
  '목': 3,
  '금': 4,
  '토': 5,
  '일': 6,
};

// 시간 문자열을 Date 객체로 변환
const timeStringToDate = (timeStr: string): Date => {
  const [hours, minutes] = timeStr.split(':').map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date;
};

// Date 객체를 시간 문자열로 변환
const dateToTimeString = (date: Date): string => {
  return date.toTimeString().substring(0, 5);
};

// duration_hours를 사용하여 endTime 계산
const calculateEndTime = (startTime: string, durationHours: number): string => {
  const [hours, minutes] = startTime.split(':').map(Number);
  const totalMinutes = hours * 60 + minutes + durationHours * 60;
  const endHours = Math.floor(totalMinutes / 60) % 24;
  const endMins = totalMinutes % 60;
  return `${String(endHours).padStart(2, '0')}:${String(endMins).padStart(2, '0')}`;
};

// info에서 title 추출 (예: "캡스톤디자 인(1) 미래융합 정보관 (225)" -> "캡스톤디자 인(1)")
const extractTitle = (info: string): string => {
  // 괄호나 공백으로 분리하여 첫 번째 부분을 title로 사용
  const parts = info.split(/[\(\)]/);
  return parts[0]?.trim() || info;
};

export default function AddLectureBulkScreen({ route, navigation }: AddLectureBulkScreenProp) {
  const { timetableData } = route.params;

  // 초기 데이터 변환
  const convertTimetableDataToLectures = (): LectureItem[] => {
    const lectures: LectureItem[] = [];

    Object.keys(timetableData).forEach((dayLabel) => {
      const dayIndex = DAY_TO_INDEX[dayLabel];
      if (dayIndex === undefined) return;

      timetableData[dayLabel].forEach((item, index) => {
        const title = extractTitle(item.info);
        const endTime = calculateEndTime(item.start_time, item.duration_hours);
        
        // 고유한 ID 생성: 요일인덱스-배열인덱스-시작시간-타임스탬프
        const uniqueId = `lecture-${dayIndex}-${index}-${item.start_time.replace(':', '')}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        
        lectures.push({
          id: uniqueId,
          title,
          memo: item.info,
          startTime: item.start_time,
          endTime,
          dayOfWeek: dayIndex,
          dayLabel,
        });
      });
    });

    return lectures;
  };

  const [lectures, setLectures] = useState<LectureItem[]>(convertTimetableDataToLectures());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingLecture, setEditingLecture] = useState<LectureItem | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newLecture, setNewLecture] = useState<Partial<LectureItem>>({
    title: '',
    memo: '',
    startTime: '09:00',
    endTime: '10:00',
    dayOfWeek: 0,
    dayLabel: '월',
  });

  const [showTimePicker, setShowTimePicker] = useState<'start' | 'end' | 'none'>('none');
  const [showDayPicker, setShowDayPicker] = useState(false);
  const [timePickerDate, setTimePickerDate] = useState(new Date());

  // 수정 모드 시작
  const handleEdit = (lecture: LectureItem) => {
    setEditingId(lecture.id);
    setEditingLecture({ ...lecture });
    setIsAddingNew(false);
  };

  // 수정 저장
  const handleSaveEdit = () => {
    if (!editingLecture) return;

    if (!editingLecture.title?.trim()) {
      Alert.alert('알림', '수업 이름을 입력해주세요.');
      return;
    }

    setLectures((prev) =>
      prev.map((item) => (item.id === editingId ? { ...editingLecture, id: item.id } : item))
    );
    setEditingId(null);
    setEditingLecture(null);
  };

  // 수정 취소
  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingLecture(null);
  };

  // 삭제
  const handleDelete = (id: string) => {
    Alert.alert('삭제', '이 수업을 삭제하시겠습니까?', [
      { text: '취소', style: 'cancel' },
      {
        text: '삭제',
        style: 'destructive',
        onPress: () => {
          setLectures((prev) => prev.filter((item) => item.id !== id));
        },
      },
    ]);
  };

  // 추가 모드 시작
  const handleAddNew = () => {
    setIsAddingNew(true);
    setNewLecture({
      title: '',
      memo: '',
      startTime: '09:00',
      endTime: '10:00',
      dayOfWeek: 0,
      dayLabel: '월',
    });
    setEditingId(null);
  };

  // 새 항목 저장
  const handleSaveNew = () => {
    if (!newLecture.title?.trim()) {
      Alert.alert('알림', '수업 이름을 입력해주세요.');
      return;
    }

    if (newLecture.dayOfWeek === undefined) {
      Alert.alert('알림', '요일을 선택해주세요.');
      return;
    }

    const lecture: LectureItem = {
      id: `lecture-new-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      title: newLecture.title.trim(),
      memo: newLecture.memo || '',
      startTime: newLecture.startTime || '09:00',
      endTime: newLecture.endTime || '10:00',
      dayOfWeek: newLecture.dayOfWeek,
      dayLabel: newLecture.dayLabel || DAY_LABELS[newLecture.dayOfWeek],
    };

    setLectures((prev) => [...prev, lecture]);
    setIsAddingNew(false);
    setNewLecture({
      title: '',
      memo: '',
      startTime: '09:00',
      endTime: '10:00',
      dayOfWeek: 0,
      dayLabel: '월',
    });
  };

  // 새 항목 취소
  const handleCancelNew = () => {
    setIsAddingNew(false);
    setNewLecture({
      title: '',
      memo: '',
      startTime: '09:00',
      endTime: '10:00',
      dayOfWeek: 0,
      dayLabel: '월',
    });
  };

  // 시간 선택
  const handleTimeChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
    setShowTimePicker('none');
    if (!selectedDate) return;

    const timeStr = dateToTimeString(selectedDate);

    if (isAddingNew) {
      if (showTimePicker === 'start') {
        setNewLecture((prev) => ({
          ...prev,
          startTime: timeStr,
        }));
      } else {
        setNewLecture((prev) => ({
          ...prev,
          endTime: timeStr,
        }));
      }
    } else if (editingLecture) {
      if (showTimePicker === 'start') {
        setEditingLecture((prev) => (prev ? { ...prev, startTime: timeStr } : null));
      } else {
        setEditingLecture((prev) => (prev ? { ...prev, endTime: timeStr } : null));
      }
    }
  };

  // 요일 선택
  const handleDaySelect = (dayIndex: number) => {
    if (isAddingNew) {
      setNewLecture((prev) => ({
        ...prev,
        dayOfWeek: dayIndex,
        dayLabel: DAY_LABELS[dayIndex],
      }));
    } else if (editingLecture) {
      setEditingLecture((prev) =>
        prev
          ? {
              ...prev,
              dayOfWeek: dayIndex,
              dayLabel: DAY_LABELS[dayIndex],
            }
          : null
      );
    }
    setShowDayPicker(false);
  };

  // Finish 버튼 - API 호출
  const handleFinish = async () => {
    if (lectures.length === 0) {
      Alert.alert('알림', '등록할 수업이 없습니다.');
      return;
    }

    try {
      const payload: PostLectureBulk[] = lectures.map((lecture) => ({
        title: lecture.title,
        memo: lecture.memo || undefined,
        startTime: lecture.startTime,
        endTime: lecture.endTime,
        dayOfWeek: lecture.dayOfWeek,
      }));

      await createLecturesBulk(payload);
      Alert.alert('완료', '수업이 일괄 등록되었습니다.', [
        {
          text: '확인',
          onPress: () => navigation.replace('Lecture'),
        },
      ]);
    } catch (error: any) {
      console.error('수업 일괄 등록 실패:', error);
      Alert.alert('에러', error.response?.data?.message || '수업 등록에 실패했습니다.');
    }
  };

  const renderLectureItem = ({ item }: { item: LectureItem }) => {
    if (editingId === item.id && editingLecture) {
      return (
        <View style={styles.editCard}>
          <TextInput
            style={styles.editInput}
            placeholder="수업 이름"
            value={editingLecture.title}
            onChangeText={(text) => setEditingLecture((prev) => (prev ? { ...prev, title: text } : null))}
          />
          <TextInput
            style={[styles.editInput, styles.memoInput]}
            placeholder="메모"
            value={editingLecture.memo}
            onChangeText={(text) => setEditingLecture((prev) => (prev ? { ...prev, memo: text } : null))}
            multiline
          />
          <View style={styles.timeRow}>
            <TouchableOpacity
              style={styles.timeButton}
              onPress={() => {
                setTimePickerDate(timeStringToDate(editingLecture.startTime));
                setShowTimePicker('start');
              }}
            >
              <Text>{editingLecture.startTime}</Text>
            </TouchableOpacity>
            <Text> ~ </Text>
            <TouchableOpacity
              style={styles.timeButton}
              onPress={() => {
                setTimePickerDate(timeStringToDate(editingLecture.endTime));
                setShowTimePicker('end');
              }}
            >
              <Text>{editingLecture.endTime}</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity
            style={styles.dayButton}
            onPress={() => setShowDayPicker(true)}
          >
            <Text>{editingLecture.dayLabel}</Text>
          </TouchableOpacity>
          <View style={styles.editButtons}>
            <TouchableOpacity style={styles.saveButton} onPress={handleSaveEdit}>
              <Text style={styles.saveButtonText}>저장</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cancelButton} onPress={handleCancelEdit}>
              <Text style={styles.cancelButtonText}>취소</Text>
            </TouchableOpacity>
          </View>
        </View>
      );
    }

    return (
      <View style={styles.lectureCard}>
        <View style={styles.lectureInfo}>
          <Text style={styles.lectureTitle}>{item.title}</Text>
          <Text style={styles.lectureDetails}>
            {item.dayLabel} {item.startTime} ~ {item.endTime}
          </Text>
          {item.memo ? <Text style={styles.lectureMemo}>{item.memo}</Text> : null}
        </View>
        <TouchableOpacity
          style={styles.editIconButton}
          onPress={() => handleEdit(item)}
        >
          <Icon name="pencil" size={20} color="#007AFF" />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.deleteIconButton}
          onPress={() => handleDelete(item.id)}
        >
          <Icon name="trash" size={20} color="#FF3B30" />
        </TouchableOpacity>
      </View>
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
        <Text style={styles.title}>수업을 확인해주세요</Text>

        <ScrollView style={styles.listContainer} showsVerticalScrollIndicator={false}>
          <FlatList
            data={lectures}
            keyExtractor={(item) => item.id}
            renderItem={renderLectureItem}
            scrollEnabled={false}
          />

          {isAddingNew && (
            <View style={styles.addCard}>
              <TextInput
                style={styles.editInput}
                placeholder="수업 이름"
                value={newLecture.title}
                onChangeText={(text) => setNewLecture((prev) => ({ ...prev, title: text }))}
              />
              <TextInput
                style={[styles.editInput, styles.memoInput]}
                placeholder="메모"
                value={newLecture.memo}
                onChangeText={(text) => setNewLecture((prev) => ({ ...prev, memo: text }))}
                multiline
              />
              <View style={styles.timeRow}>
                <TouchableOpacity
                  style={styles.timeButton}
                  onPress={() => {
                    setTimePickerDate(timeStringToDate(newLecture.startTime || '09:00'));
                    setShowTimePicker('start');
                  }}
                >
                  <Text>{newLecture.startTime}</Text>
                </TouchableOpacity>
                <Text> ~ </Text>
                <TouchableOpacity
                  style={styles.timeButton}
                  onPress={() => {
                    setTimePickerDate(timeStringToDate(newLecture.endTime || '10:00'));
                    setShowTimePicker('end');
                  }}
                >
                  <Text>{newLecture.endTime}</Text>
                </TouchableOpacity>
              </View>
              <TouchableOpacity
                style={styles.dayButton}
                onPress={() => setShowDayPicker(true)}
              >
                <Text>{newLecture.dayLabel}</Text>
              </TouchableOpacity>
              <View style={styles.editButtons}>
                <TouchableOpacity style={styles.saveButton} onPress={handleSaveNew}>
                  <Text style={styles.saveButtonText}>저장</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.cancelButton} onPress={handleCancelNew}>
                  <Text style={styles.cancelButtonText}>취소</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          <TouchableOpacity style={styles.addButton} onPress={handleAddNew}>
            <Icon name="add" size={24} color="#007AFF" />
            <Text style={styles.addButtonText}>추가하기</Text>
          </TouchableOpacity>
        </ScrollView>

        <TouchableOpacity style={styles.finishButton} onPress={handleFinish}>
          <Text style={styles.finishButtonText}>finish</Text>
        </TouchableOpacity>
      </View>

      {/* 시간 선택 피커 */}
      {showTimePicker !== 'none' && (
        <DateTimePicker
          value={timePickerDate}
          mode="time"
          is24Hour={true}
          display="spinner"
          onChange={handleTimeChange}
        />
      )}

      {/* 요일 선택 모달 */}
      <Modal
        visible={showDayPicker}
        transparent
        animationType="fade"
        onRequestClose={() => setShowDayPicker(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowDayPicker(false)}
        >
          <View style={styles.modalContent}>
            {DAY_LABELS.map((label, index) => (
              <TouchableOpacity
                key={label}
                style={[
                  styles.dayOption,
                  (isAddingNew
                    ? newLecture.dayOfWeek === index
                    : editingLecture?.dayOfWeek === index) && styles.dayOptionSelected,
                ]}
                onPress={() => handleDaySelect(index)}
              >
                <Text
                  style={[
                    styles.dayOptionText,
                    (isAddingNew
                      ? newLecture.dayOfWeek === index
                      : editingLecture?.dayOfWeek === index) && styles.dayOptionTextSelected,
                  ]}
                >
                  {label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  backHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderBottomWidth: 0,
    borderBottomColor: '#eee',
  },
  innerContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 20,
  },
  listContainer: {
    flex: 1,
    marginBottom: 20,
  },
  lectureCard: {
    flexDirection: 'row',
    backgroundColor: '#F1F3F5',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    alignItems: 'center',
  },
  lectureInfo: {
    flex: 1,
  },
  lectureTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111',
    marginBottom: 4,
  },
  lectureDetails: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  lectureMemo: {
    fontSize: 12,
    color: '#999',
  },
  editIconButton: {
    padding: 8,
    marginLeft: 8,
  },
  deleteIconButton: {
    padding: 8,
    marginLeft: 4,
  },
  editCard: {
    backgroundColor: '#F1F3F5',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  addCard: {
    backgroundColor: '#F1F3F5',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  editInput: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
    color: '#111',
  },
  memoInput: {
    height: 80,
    textAlignVertical: 'top',
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  timeButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 12,
    minWidth: 80,
    alignItems: 'center',
  },
  dayButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    alignItems: 'center',
  },
  editButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  saveButton: {
    flex: 1,
    backgroundColor: '#007AFF',
    borderRadius: 8,
    padding: 12,
    marginRight: 8,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#E5E5EA',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#111',
    fontWeight: '600',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EAF2FF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  addButtonText: {
    marginLeft: 8,
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600',
  },
  finishButton: {
    backgroundColor: '#007AFF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 20,
  },
  finishButtonText: {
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

