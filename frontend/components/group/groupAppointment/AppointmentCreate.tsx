// 약속생성 첫번째 화면임
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,

} from "react-native";

import type {CreateGroupScheduleDto} from "../../../api/types"
import {} from "../../../api/groupApi"

import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons as Icon } from "@expo/vector-icons";
import { StatusBar } from "react-native";
import { Keyboard, TouchableWithoutFeedback, TextInput } from "react-native";
const SCREEN_HEIGHT = Dimensions.get('screen').height;

export default function AppointmentCreate({ navigation, route }: { navigation: any, route: any }) {

  const { groupId } = route.params;
  const [title, setTitle] = useState('');
  const [memo, setMemo] = useState('');

  const nextButton = () => {
    if(!title) {
      alert('약속 이름을 입력해주세요!');
      return;
    }
    navigation.navigate(
      "AppointmentSelectFriends", {
        title: title,
        memo: memo,
        groupId : groupId
    })
 }

  return (
    // SafeAreaView는 아이폰의 노치나 하단 바 영역을 피해서 UI를 그려줍니다.
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.backHeader}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="chevron-back" size={26} color="#000" />
        </TouchableOpacity>
      </View>

      {/* TouchableWithoutFeedback과 Keyboard.dismiss를 사용해 배경 터치 시 키보드가 내려가도록 합니다. */}
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.innerContainer}>
          <Text style={styles.title}>약속이름을 알려주세요.</Text>

          {/* 일정 이름 입력 필드 */}
          <TextInput
            style={styles.input}
            placeholder="약속 이름을 입력해주세요"
            placeholderTextColor="#C7C7CD"
            value={title}
            onChangeText={setTitle}
          />

          {/* 일정 내용 입력 필드 (여러 줄 입력 가능) */}
          <TextInput
            style={[styles.input, styles.multilineInput]}
            placeholder="간단한 메모를 입력해주세요(선택사항)"
            placeholderTextColor="#C7C7CD"
            value={memo}
            onChangeText={setMemo}
            multiline={true} // 여러 줄 입력 활성화
            textAlignVertical="top" // 안드로이드에서 텍스트가 위에서부터 시작하도록 설정
          />

          {/* 'next' 버튼 */}
          <TouchableOpacity
            style={styles.nextButton}
          >
            <Text style={styles.buttonText} onPress={nextButton}>next</Text>
          </TouchableOpacity>
        </View>
      </TouchableWithoutFeedback>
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
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: SCREEN_HEIGHT / 9
  },
  input: {
    width: '100%',
    height: 55,
    backgroundColor: '#F1F3F5', // 이전 질문에서 찾은 색상 코드
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 15,
    fontSize: 16,
    marginBottom: 20,
  },
  multilineInput: {
    height: 150,
    paddingTop: 15, // 텍스트가 위쪽에 붙도록 패딩 추가
    marginBottom: 35
  },
  classButton: {
    width: '70%',
    height: 60,
    backgroundColor: '#007AFF', // 표준적인 파란색 버튼
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 30
  },
  nextButton: {
    width: '40%',
    height: 35,
    backgroundColor: '#007AFF', // 표준적인 파란색 버튼
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 50,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
});
