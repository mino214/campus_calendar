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
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons as Icon } from "@expo/vector-icons";

// Android에서 애니메이션 활성화
if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function GroupVoteScreen({ navigation, route }: any) {
  const groupId = route?.params?.groupId ?? 1;
  // const { candidateId, startTime, endTime, dayOfWeek, reason } = route.params.candidates;
  const currentUser = "nickname"; // 로그인한 유저 (mock)

  // 상태
  const [loading, setLoading] = useState(true);
  const [phase, setPhase] = useState<"vote" | "result" | "final">("vote");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [showDescription, setShowDescription] = useState(false);
  const [groupInfo, setGroupInfo] = useState<any>(null);
  const [voteOptions, setVoteOptions] = useState<
    { id: number; date: string; time: string; votes: number }[]
  >([]);

  // Mock 데이터
  // useEffect(() => {
  //   setLoading(true);
  //   setTimeout(() => {
  //     setGroupInfo({
  //       id: groupId,
  //       name: "RUST를 사랑하는 모임",
  //       leader: "nickname",
  //       description:
  //         "RUST 언어와 시스템 프로그래밍에 대해 공부하고 발표하는 소모임입니다. 매주 발표자와 주제를 정하고 코드 리뷰를 함께 진행합니다.",
  //     });

  //     setVoteOptions([
  //       { id: 1, date: "11/11(화)", time: "14:00 ~ 15:30", votes: 3 },
  //       { id: 2, date: "11/12(수)", time: "16:00 ~ 17:30", votes: 5 },
  //       { id: 3, date: "11/13(목)", time: "10:00 ~ 11:30", votes: 1 },
  //     ]);

  //     setLoading(false);
  //   }, 700);
  // }, []);

  const handleVote = () => {
    if (selectedId === null) {
      alert("시간을 선택해주세요!");
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setVoteOptions((prev) =>
        prev.map((item) =>
          item.id === selectedId ? { ...item, votes: item.votes + 1 } : item
        )
      );
      setPhase("result");
      setLoading(false);
    }, 600);
  };

  const handleConfirm = () => {
    if (currentUser !== groupInfo.leader) {
      alert("약속 확정은 그룹장만 할 수 있습니다.");
      return;
    }
    setPhase("final");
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

        {/* ▼ 설명 토글 */}
        <TouchableOpacity onPress={toggleDescription} activeOpacity={0.8}>
          <Text style={styles.meetingTitle}>
            공부 모임 {showDescription ? "▲" : "▼"}
          </Text>
        </TouchableOpacity>

        {showDescription && (
          <View style={styles.descBox}>
            <Text style={styles.descText}>{groupInfo?.description}</Text>
            <Text style={styles.descLeader}>
              만든 사람: {groupInfo?.leader}
            </Text>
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

          <TouchableOpacity style={styles.bottomBtn} onPress={handleVote}>
            <Text style={styles.bottomBtnText}>투표하기</Text>
          </TouchableOpacity>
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

          {currentUser === groupInfo.leader && (
            <TouchableOpacity style={styles.bottomBtn} onPress={handleConfirm}>
              <Text style={styles.bottomBtnText}>약속 확정</Text>
            </TouchableOpacity>
          )}
        </>
      )}

      {phase === "final" && (
        <View style={styles.finalContainer}>
          <Text style={styles.finalLeader}>계획자: {groupInfo?.leader}</Text>
          <View style={styles.finalBox}>
            <Text style={styles.finalDesc}>{groupInfo?.description}</Text>
          </View>

          <TouchableOpacity
            style={[
              styles.bottomBtn,
              { backgroundColor: "#34C759", marginTop: 20 },
            ]}
            onPress={() => navigation.navigate("GroupMain")}
          >
            <Text style={styles.bottomBtnText}>그룹 홈으로</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

// 🎨 스타일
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
  bottomBtn: {
    alignSelf: "center",
    backgroundColor: "#007AFF",
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 60,
    marginTop: 20,
  },
  bottomBtnText: { color: "white", fontSize: 18, fontWeight: "bold" },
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
});