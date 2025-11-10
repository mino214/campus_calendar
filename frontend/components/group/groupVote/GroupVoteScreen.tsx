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

// ✅ Android에서 애니메이션 활성화
if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

// 공통 하단바 컴포넌트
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
          style={[styles.barBtn, styles.btnBlue, rightDisabled && { opacity: 0.6 }]}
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
  const currentUser = "nickname"; // 로그인한 유저 (mock)
  const [loading, setLoading] = useState(true);
  const [phase, setPhase] = useState<"vote" | "result" | "final">("vote");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [showDescription, setShowDescription] = useState(false);
  const [groupInfo, setGroupInfo] = useState<any>(null);
  const [voteOptions, setVoteOptions] = useState<
    { id: number; date: string; time: string; votes: number }[]
  >([]);

  const isLeader = groupInfo?.leader === currentUser;

  useEffect(() => {
    setTimeout(() => {
      setGroupInfo({
        name: "RUST를 사랑하는 모임",
        leader: "nickname",
        description:
          "RUST 언어와 시스템 프로그래밍을 함께 공부하는 스터디 모임입니다. 매주 발표자와 주제를 정하고 코드 리뷰를 진행합니다.",
      });

      setVoteOptions([
        { id: 1, date: "11/11(화)", time: "14:00 ~ 15:30", votes: 3 },
        { id: 2, date: "11/12(수)", time: "16:00 ~ 17:30", votes: 5 },
        { id: 3, date: "11/13(목)", time: "10:00 ~ 11:30", votes: 1 },
      ]);
      setLoading(false);
    }, 500);
  }, []);

  const handleVote = () => {
    if (selectedId === null) return alert("시간을 선택해주세요!");
    setVoteOptions((prev) =>
      prev.map((v) => (v.id === selectedId ? { ...v, votes: v.votes + 1 } : v))
    );
    setPhase("result");
  };

  const handleConfirm = () => {
    if (!isLeader) return alert("약속 확정은 그룹장만 가능합니다.");
    setPhase("final");
  };

  const handleResetVote = () => {
    if (!isLeader) return alert("투표 다시하기는 그룹장만 가능합니다.");
    Alert.alert("투표 다시하기", "기존 투표 기록이 모두 초기화됩니다.", [
      { text: "취소", style: "cancel" },
      {
        text: "확인",
        onPress: () => {
          LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
          setVoteOptions((prev) => prev.map((v) => ({ ...v, votes: 0 })));
          setSelectedId(null);
          setPhase("vote");
        },
      },
    ]);
  };

  const toggleDescription = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setShowDescription(!showDescription);
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={{ marginTop: 10, color: "#555" }}>불러오는 중...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* 헤더 */}
      <View style={styles.backHeader}>
        <TouchableOpacity onPress={() => navigation.navigate("GroupMain")}>
          <Icon name="chevron-back" size={26} color="#000" />
        </TouchableOpacity>
      </View>

      {/* 그룹 정보 */}
      <View style={styles.headerBox}>
        <View style={styles.circle}>
          <Text style={styles.circleText}>{groupInfo?.name?.[0] ?? "?"}</Text>
        </View>
        <Text style={styles.groupName}>{groupInfo?.name}</Text>

        <TouchableOpacity onPress={toggleDescription}>
          <Text style={styles.meetingTitle}>
            공부 모임 {showDescription ? "▲" : "▼"}
          </Text>
        </TouchableOpacity>

        {showDescription && (
          <View style={styles.descBox}>
            <Text style={styles.descText}>{groupInfo?.description}</Text>
            <Text style={styles.descLeader}>👑 만든 사람: {groupInfo?.leader}</Text>
          </View>
        )}
      </View>

      {/* 단계별 화면 */}
      {phase === "vote" && (
        <>
          <ScrollView contentContainerStyle={styles.scrollContainer}>
            {voteOptions.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.optionBox,
                  selectedId === item.id && { backgroundColor: "#007AFF" },
                ]}
                onPress={() => setSelectedId(item.id)}
              >
                <Text
                  style={[
                    styles.optionText,
                    selectedId === item.id && { color: "#fff" },
                  ]}
                >
                  {item.date}
                </Text>
                <Text
                  style={[
                    styles.optionSub,
                    selectedId === item.id && { color: "#fff" },
                  ]}
                >
                  {item.time}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <BottomBar
            onLeftPress={() => navigation.navigate("GroupMain")}
            rightLabel="투표하기"
            onRightPress={handleVote}
            rightDisabled={selectedId === null}
          />
        </>
      )}

      {phase === "result" && (
        <>
          <ScrollView contentContainerStyle={styles.scrollContainer}>
            {voteOptions.map((item) => (
              <View key={item.id} style={styles.optionBox}>
                <Text style={styles.optionText}>{item.date}</Text>
                <Text style={styles.optionSub}>{item.time}</Text>
                <Text style={styles.voteCount}>득표수: {item.votes}</Text>
              </View>
            ))}
          </ScrollView>
          <BottomBar
            onLeftPress={() => navigation.navigate("GroupMain")}
            rightLabel={isLeader ? "약속 확정" : undefined}
            onRightPress={isLeader ? handleConfirm : undefined}
          />
        </>
      )}

      {phase === "final" && (
        <>
          <View style={styles.finalContainer}>
            <Text style={styles.finalLeader}>계획자: {groupInfo?.leader}</Text>
            <View style={styles.finalBox}>
              <Text style={styles.finalDesc}>{groupInfo?.description}</Text>
            </View>
          </View>
          <BottomBar
            onLeftPress={() => navigation.navigate("GroupMain")}
            rightLabel={isLeader ? "투표 다시하기" : undefined}
            onRightPress={isLeader ? handleResetVote : undefined}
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
  meetingTitle: {
    fontSize: 22,
    fontWeight: "bold",
    marginTop: 5,
    color: "#111",
  },
  descBox: {
    backgroundColor: "#F9FAFB",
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
    backgroundColor: "#F9FAFB",
    borderRadius: 12,
    padding: 20,
    minHeight: 120,
  },
  finalDesc: { fontSize: 15, color: "#333" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },

  // ✅ 하단바
  barWrap: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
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