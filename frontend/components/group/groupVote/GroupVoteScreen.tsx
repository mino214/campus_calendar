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

// Android 애니메이션
if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

// 공통 하단바
function BottomBar({
  leftLabel = "그룹 홈으로",
  onLeftPress,
  rightLabel,
  onRightPress,
  rightDisabled = false,
}: {
  leftLabel?: string;
  onLeftPress: () => void;
  rightLabel?: string;
  onRightPress?: () => void;
  rightDisabled?: boolean;
}) {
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

export default function GroupVoteScreen({ navigation, route }: any) {
  const groupId: number = route?.params?.groupId;
  const appointmentId: number = route?.params?.appointmentId;
  const isLeader: boolean = route?.params?.isLeader;
  const currentUser = route?.params?.currentUserNickname ?? "";

  const [loading, setLoading] = useState(true);
  const [phase, setPhase] = useState<"vote" | "result" | "final">("vote");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [showDescription, setShowDescription] = useState(false);

  const [appointmentInfo, setAppointmentInfo] = useState<{
    title: string;
    memo: string | null;
    creatorName: string;
  } | null>(null);

  const [voteOptions, setVoteOptions] = useState<
    { id: number; date: string; time: string; votes: number }[]
  >([]);

  // 날짜 포맷
  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return `${d.getMonth() + 1}/${d.getDate()}`;
  };
  const formatTime = (iso: string) => {
    const d = new Date(iso);
    return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  };

  // 초기 불러오기
  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    try {
      setLoading(true);

      const detail = await fetchAppointmentDetail(groupId, appointmentId);
      const myVote = await fetchMyVote(groupId, appointmentId);
      const voteCounts = await fetchVoteCount(groupId, appointmentId);

      setSelectedId(myVote?.candidateId ?? null);

      const transformed = detail.candidates.map((c) => ({
        id: c.id,
        date: `${formatDate(c.startTime)} (${["월", "화", "수", "목", "금", "토", "일"][c.dayOfWeek]})`,
        time: `${formatTime(c.startTime)} ~ ${formatTime(c.endTime)}`,
        votes: voteCounts.find((v) => v.candidateId === c.id)?.voteCount ?? 0,
      }));

      setVoteOptions(transformed);
      setAppointmentInfo(detail.appointment);
    } catch (e) {
      Alert.alert("오류", "약속 정보를 불러오지 못했습니다.");
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // 투표 처리
  const handleVote = async () => {
    if (!selectedId) return Alert.alert("알림", "선택된 후보가 없습니다.");

    try {
      setLoading(true);
      await voteCandidate(groupId, appointmentId, { candidateId: selectedId });

      const updatedCounts = await fetchVoteCount(groupId, appointmentId);

      setVoteOptions((prev) =>
        prev.map((opt) => ({
          ...opt,
          votes: updatedCounts.find((v) => v.candidateId === opt.id)?.voteCount ?? 0,
        }))
      );

      setPhase("result");
    } catch (e) {
      Alert.alert("오류", "투표 중 문제가 발생했습니다.");
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // 확정 처리
  const handleConfirm = async () => {
    if (!isLeader) return Alert.alert("권한 없음", "그룹장만 확정할 수 있습니다.");
    if (!selectedId) return Alert.alert("알림", "선택된 후보가 없습니다.");

    try {
      setLoading(true);

      const result = await confirmAppointment(groupId, appointmentId, {
        candidateId: selectedId,
      });

      if (!result.success) {
        Alert.alert("오류", "약속 확정 실패");
        return;
      }

      setPhase("final");
    } catch (e) {
      Alert.alert("오류", "약속 확정 중 오류");
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const toggleDescription = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setShowDescription((prev) => !prev);
  };

  // 로딩 UI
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

      {/* 제목 + 메모 */}
      <View style={styles.headerBox}>
        <View style={styles.circle}>
          <Text style={styles.circleText}>{appointmentInfo?.creatorName?.[0] ?? "?"}</Text>
        </View>
        <Text style={styles.groupName}>{appointmentInfo?.title}</Text>

        <TouchableOpacity onPress={toggleDescription}>
          <Text style={styles.meetingTitle}>
            약속 정보 {showDescription ? "▲" : "▼"}
          </Text>
        </TouchableOpacity>

        {showDescription && (
          <View style={styles.descBox}>
            <Text style={styles.descText}>{appointmentInfo?.memo}</Text>
            <Text style={styles.descLeader}>만든 사람: {appointmentInfo?.creatorName}</Text>
          </View>
        )}
      </View>

      {/* STEP - VOTE */}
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

      {/* STEP - RESULT */}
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

          {isLeader && (
            <BottomBar
              onLeftPress={() => navigation.goBack()}
              rightLabel="약속 확정"
              onRightPress={handleConfirm}
            />
          )}
        </>
      )}

      {/* STEP - FINAL */}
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
            rightLabel={isLeader ? "투표 다시하기" : undefined}
            onRightPress={isLeader ? () => setPhase("vote") : undefined}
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
  descText: { fontSize: 14, color: "#444", textAlign: "center", lineHeight: 20 },
  descLeader: { fontSize: 13, color: "#666", marginTop: 8, textAlign: "center" },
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