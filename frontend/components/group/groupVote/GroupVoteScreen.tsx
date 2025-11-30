// frontend/components/group/groupAppointment/GroupVoteScreen.tsx

import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  LayoutAnimation,
  Platform,
  UIManager,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons as Icon } from "@expo/vector-icons";

import {
  fetchAppointmentDetail,
  fetchMyVote,
  fetchVoteCount,
  voteCandidate,
  confirmAppointment,
} from "../../../api/AppointmentApi";

import { fetchCurrentUser } from "../../../api/userApi";

// Android LayoutAnimation 허용
if (
  Platform.OS === "android" &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

/** 공통 하단바 컴포넌트 */
interface BottomBarProps {
  leftLabel?: string;
  onLeftPress: () => void;
  rightLabel?: string;
  onRightPress?: () => void;
  rightDisabled?: boolean;
}

function BottomBar({
  leftLabel = "그룹 홈으로",
  onLeftPress,
  rightLabel,
  onRightPress,
  rightDisabled = false,
}: BottomBarProps) {
  return (
    <View style={styles.barWrap}>
      <TouchableOpacity style={[styles.barBtn, styles.btnGray]} onPress={onLeftPress}>
        <Text style={styles.barBtnText}>{leftLabel}</Text>
      </TouchableOpacity>

      {rightLabel && (
        <TouchableOpacity
          style={[styles.barBtn, styles.btnBlue, rightDisabled && { opacity: 0.5 }]}
          onPress={onRightPress}
          disabled={rightDisabled}
        >
          <Text style={styles.barBtnText}>{rightLabel}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

type GroupVoteScreenProps = {
  navigation: any;
  route: {
    params: {
      groupId: number;
      appointmentId: number;
    };
  };
};

export default function GroupVoteScreen({ navigation, route }: GroupVoteScreenProps) {
  const groupId = Number(route?.params?.groupId);
  const appointmentId = Number(route?.params?.appointmentId);

  // creatorId 기반으로 리더 판별
  const [isLeader, setIsLeader] = useState<boolean>(false);

  const [loading, setLoading] = useState<boolean>(true);
  const [phase, setPhase] = useState<"vote" | "result" | "final">("vote");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [showDescription, setShowDescription] = useState<boolean>(false);

  const [appointmentInfo, setAppointmentInfo] = useState<{
    title: string;
    memo: string | null;
    creatorId: number;
    creatorName: string;
  } | null>(null);

  const [voteOptions, setVoteOptions] = useState<
    { id: number; date: string; time: string; votes: number }[]
  >([]);

  /** 날짜/시간 포맷 함수 */
  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return `${d.getMonth() + 1}/${d.getDate()}`;
  };

  const formatTime = (iso: string) => {
    const d = new Date(iso);
    return `${String(d.getHours()).padStart(2, "0")}:${String(
      d.getMinutes()
    ).padStart(2, "0")}`;
  };

  /** 초기 로딩 */
  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadAll = async () => {
    try {
      setLoading(true);
      console.log("GroupVoteScreen loadAll start", { groupId, appointmentId });

      // 1) 현재 로그인 유저
      const me = await fetchCurrentUser();
      console.log("현재 유저:", me);

      // 2) 약속 상세 + 후보
      const detail = await fetchAppointmentDetail(groupId, appointmentId);
      console.log("약속 상세:", detail);

      // 3) 리더 판별 (creatorId == me.userId)
      setIsLeader(detail.appointment.creatorId == me.userId);
      console.log(detail.appointment.creatorId + '' + me.userId + ' : ', detail.appointment.creatorId === me.userId);

      // 4) 내가 이미 투표한 후보
      let myVote = null;
      try {
        myVote = await fetchMyVote(groupId, appointmentId);
      } catch (e) {
        // 아직 투표 안 했을 때 404 나올 수 있으니 무시
        console.log("내 투표 정보 없음 (아직 투표 안 했을 수도 있음)", e);
      }

      const myCandidateId = myVote?.candidateId ?? null;
      setSelectedId(myCandidateId);

      // 이미 투표했으면 바로 결과 화면부터 보여주기
      if (myCandidateId) {
        setPhase("result");
      } else {
        setPhase("vote");
      }

      // 5) 후보별 득표 수
      const voteCounts = await fetchVoteCount(groupId, appointmentId);
      console.log("득표수 목록:", voteCounts);

      setAppointmentInfo(detail.appointment);

      // 6) 후보 변환 (득표수 매칭 시 숫자 변환 주의!)
      const transformed = detail.candidates.map((c) => {
        const countItem = voteCounts.find(
          (v) => Number(v.candidateId) === Number(c.id)
        );

        return {
          id: Number(c.id),
          date: `${formatDate(c.startTime)} (${["월", "화", "수", "목", "금", "토", "일"][c.dayOfWeek]
            })`,
          time: `${formatTime(c.startTime)} ~ ${formatTime(c.endTime)}`,
          votes: countItem ? Number(countItem.voteCount) : 0,
        };
      });

      setVoteOptions(transformed);
    } catch (e) {
      console.error("❌ loadAll 오류:", e);
      Alert.alert("오류", "약속 정보를 불러오지 못했습니다.");
    } finally {
      setLoading(false);
    }
  };

  /** 투표 처리 */
  const handleVote = async () => {
    if (!selectedId) {
      return Alert.alert("알림", "후보를 선택해주세요.");
    }

    try {
      setLoading(true);

      // 1) 투표 API 호출
      await voteCandidate(groupId, appointmentId, { candidateId: selectedId });

      // 2) 최신 득표수 다시 조회
      const updatedCounts = await fetchVoteCount(groupId, appointmentId);

      // 3) 프론트 상태 반영 (candidateId 비교 시 Number로 통일)
      setVoteOptions((prev) =>
        prev.map((item) => {
          const found = updatedCounts.find(
            (v) => Number(v.candidateId) === Number(item.id)
          );
          return {
            ...item,
            votes: found ? Number(found.voteCount) : 0,
          };
        })
      );

      // 결과 화면으로 전환
      setPhase("result");
    } catch (e) {
      console.error("❌ handleVote 오류:", e);
      Alert.alert("오류", "투표 중 문제가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  };

  /** 약속 확정 처리 */
  const handleConfirm = async () => {
    if (!isLeader) {
      return Alert.alert("권한 없음", "그룹장만 확정할 수 있습니다.");
    }
    if (!selectedId) {
      return Alert.alert("알림", "확정할 후보를 선택해주세요.");
    }

    try {
      setLoading(true);

      const result = await confirmAppointment(groupId, appointmentId, {
        candidateId: selectedId,
      });

      console.log("확정 결과:", result);

      // success 체크 제거
      if (!result.scheduleId) {
        return Alert.alert("오류", "약속 확정 실패");
      }

      // 성공 → 화면 전환
      setPhase("final");

    } catch (e) {
      console.error("handleConfirm 오류:", e);
      Alert.alert("오류", "약속 확정 중 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  };

  /** 설명 토글 (애니메이션) */
  const toggleDescription = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setShowDescription((prev) => !prev);
  };

  /** 로딩 화면 */
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={{ marginTop: 8 }}>불러오는 중...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* 뒤로가기 */}
      <View style={styles.backHeader}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="chevron-back" size={26} color="#000" />
        </TouchableOpacity>
      </View>

      {/* 제목 / 메모 영역 */}
      <View style={styles.headerBox}>
        <View style={styles.circle}>
          <Text style={styles.circleText}>
            {appointmentInfo?.creatorName?.[0] ?? "?"}
          </Text>
        </View>

        <Text style={styles.groupName}>{appointmentInfo?.title}</Text>

        <TouchableOpacity onPress={toggleDescription}>
          <Text style={styles.meetingTitle}>
            약속 정보 {showDescription ? "▲" : "▼"}
          </Text>
        </TouchableOpacity>

        {showDescription && (
          <View style={styles.descBox}>
            <Text style={styles.descLeader}>
              만든 사람: {appointmentInfo?.creatorName}
            </Text>
            <Text style={styles.descText}>약속 설명 : {appointmentInfo?.memo}</Text>
          </View>
        )}
      </View>

      {/* 단계별 화면 */}
      {/* 1) 투표 화면 */}
      {phase === "vote" && (
        <>
          <ScrollView contentContainerStyle={styles.scrollContainer}>
            {voteOptions.map((option) => (
              <TouchableOpacity
                key={option.id}
                style={[
                  styles.optionBox,
                  selectedId === option.id && { backgroundColor: "#007AFF" },
                ]}
                onPress={() => setSelectedId(option.id)}
              >
                <Text
                  style={[
                    styles.optionText,
                    selectedId === option.id && { color: "#fff" },
                  ]}
                >
                  {option.date}
                </Text>
                <Text
                  style={[
                    styles.optionSub,
                    selectedId === option.id && { color: "#fff" },
                  ]}
                >
                  {option.time}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <BottomBar
            onLeftPress={() => navigation.goBack()}
            rightLabel="투표하기"
            onRightPress={handleVote}
            rightDisabled={!selectedId}
          />
        </>
      )}

      {/* 2) 결과 화면 */}
      {phase === "result" && (
        <>
          <ScrollView contentContainerStyle={styles.scrollContainer}>
            {voteOptions.map((option) => (
              <View key={option.id} style={styles.optionBox}>
                <Text style={styles.optionText}>{option.date}</Text>
                <Text style={styles.optionSub}>{option.time}</Text>
                <Text style={styles.voteCount}>득표수: {option.votes}</Text>
              </View>
            ))}
          </ScrollView>

          {/* 그룹장 → 약속 확정 가능 */}
          {isLeader && (
            <BottomBar
              onLeftPress={() => navigation.goBack()}
              rightLabel="약속 확정"
              onRightPress={handleConfirm}
            />
          )}

          {/* 일반 유저 → 재투표 가능 */}
          {!isLeader && (
            <BottomBar
              onLeftPress={() => navigation.goBack()}
              rightLabel="투표 다시하기"
              onRightPress={() => setPhase("vote")}
            />
          )}
        </>
      )}

      {/* 3) 확정 후 화면 */}
      {phase === "final" && (
        <>
          <View style={styles.finalContainer}>
            <Text style={styles.finalLeader}>
              계획자: {appointmentInfo?.creatorName}
            </Text>

            <View style={styles.finalBox}>
              <Text style={styles.finalDesc}>{appointmentInfo?.memo}</Text>
            </View>
          </View>

          <BottomBar
            onLeftPress={() => navigation.navigate("GroupMain")}
            rightLabel={isLeader ? "투표 다시보기" : undefined}
            onRightPress={isLeader ? () => setPhase("result") : undefined}
          />
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  backHeader: { flexDirection: "row", padding: 10 },
  headerBox: { alignItems: "center", marginVertical: 10 },
  circle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "#C6E0FF",
    justifyContent: "center",
    alignItems: "center",
  },
  circleText: { fontSize: 26, fontWeight: "bold", color: "#007AFF" },
  groupName: { fontSize: 16, color: "#333", marginTop: 8 },
  meetingTitle: { fontSize: 22, fontWeight: "bold", marginTop: 5, color: "#111" },
  descBox: {
    backgroundColor: "#F1F3F5",
    padding: 12,
    borderRadius: 10,
    width: "85%",
    marginTop: 8,
  },
  descText: {
    fontSize: 14,
    color: "#444",
    textAlign: "center",
    lineHeight: 20,
  },
  descLeader: {
    fontSize: 13,
    color: "#666",
    marginTop: 8,
    textAlign: "center",
  },
  scrollContainer: { alignItems: "center", paddingBottom: 100 },
  optionBox: {
    width: "85%",
    backgroundColor: "#F1F3F5",
    borderRadius: 12,
    padding: 15,
    marginVertical: 6,
    alignItems: "center",
  },
  optionText: { fontSize: 16, color: "#333" },
  optionSub: { fontSize: 15, color: "#555" },
  voteCount: { fontSize: 14, color: "#777", marginTop: 4 },
  finalContainer: { alignItems: "center", marginTop: 30 },
  finalLeader: { fontSize: 16, color: "#555", marginBottom: 10 },
  finalBox: {
    width: "85%",
    backgroundColor: "#F1F3F5",
    borderRadius: 12,
    padding: 20,
    minHeight: 120,
  },
  finalDesc: { fontSize: 15, color: "#333" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },

  barWrap: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 12,
    justifyContent: "space-between",
  },
  barBtn: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 6,
  },
  btnGray: { backgroundColor: "#9AA0A6" },
  btnBlue: { backgroundColor: "#007AFF" },
  barBtnText: { color: "#fff", fontSize: 16, fontWeight: "700" },
});