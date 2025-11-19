// src/group/GroupMembersPage.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Dimensions,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { fetchGroupMembers } from "../../api/groupApi";

const { width } = Dimensions.get("window");
const SIDE_PAD = 16;

// 파스텔 컬러 팔레트
const COLOR_PALETTE = [
  "#FF4D4D", // vivid red
  "#FF8A00", // vivid orange
  "#FFC000", // vivid yellow
  "#2ECC71", // vivid green
  "#00C8FF", // vivid sky blue
  "#007BFF", // vivid blue
  "#6F00FF", // vivid purple
  "#FF00D4", // vivid hot pink
  "#00FFA3", // vivid mint
  "#FF5E7E", // vivid rose
  "#4CC9A6", // mint green
  "#F26B6B", // coral red
  "#F2C64D", // yellow
  "#B388FF", // lavender purple
  "#6DA8FF", // sky blue
];
const getColorByIndex = (idx: number) =>
  COLOR_PALETTE[idx % COLOR_PALETTE.length];

export default function GroupMembersPage({ route, navigation }: any) {
  const group = route?.params?.group;

  const [members, setMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!group) return;
    loadMembers();
  }, []);

  const loadMembers = async () => {
    try {
      setLoading(true);
      const result = await fetchGroupMembers(group.groupId);
      setMembers(result);
    } finally {
      setLoading(false);
    }
  };

  const onPressItem = (id: number, nickname: String) => {
    navigation.navigate("FriendTimetableScreen", { id, nickname });
  };


  const handleGroupAddFriends = async () => {
    navigation.navigate("GroupAddFriends",{
        groupId: group.groupId,
        groupMembers : members,
        onRefresh: loadMembers,
    })
  }



  const getInitial = (name?: string) =>
    name?.trim()?.charAt(0)?.toUpperCase() ?? "?";

  return (
    <SafeAreaView style={styles.safe}>
      {/* 히어로 */}
      <View style={styles.hero}>
        {group.profileImage ? (
          <Image source={{ uri: group.profileImage }} style={styles.avatarImgBig} />
        ) : (
          <View style={styles.avatarBig}>
            <Text style={styles.avatarBigText}>{getInitial(group.groupName)}</Text>
          </View>
        )}
        <Text style={styles.heroTitle}>{group.groupName}</Text>
      </View>

      {/* 멤버 리스트 */}
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <View style={styles.membersCard}>
          {loading && <ActivityIndicator size="large" color="#777" style={{ marginTop: 20 }} />}

          {!loading && members.length === 0 && (
            <Text style={{ textAlign: "center", color: "#777", padding: 20 }}>
              멤버가 없습니다.
            </Text>
          )}
          {members.map((m, idx) => (
            <TouchableOpacity key={m.id}
             style={styles.memberItem}
             onPress={() => onPressItem(m.id, m.nickname)} 
            >
              {m.profileImage ? (
                <Image source={{ uri: m.profileImage }} style={styles.memberIconImg} />
              ) : (
                <View
                  style={[
                    styles.memberIcon,
                    { backgroundColor: getColorByIndex(idx) }, // 색상 적용
                  ]}
                >
                  <Text style={styles.memberIconText}> {getInitial(m.nickname)}</Text>
                </View>
              )}

              <Text style={styles.memberName}>{m.nickname}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>



      {/* 하단탭 */}
      <View style={styles.bottomFixed}>

        <TouchableOpacity onPress={handleGroupAddFriends}>
          <Text style={styles.leaveLabel}>친구 초대</Text>
        </TouchableOpacity>

        <View style={styles.segment}>
          <TouchableOpacity
            style={styles.segBtn}
            onPress={() => navigation.replace("GroupDetailPage", { group })}
          >
            <Text style={styles.segText}>시간표</Text>
          </TouchableOpacity>

          <View style={[styles.segBtn, styles.segBtnActive]}>
            <Text style={[styles.segText, styles.segTextActive]}>멤버</Text>
          </View>

          <TouchableOpacity
            style={styles.segBtn}
            onPress={() => navigation.navigate("GroupBoardPage", { group })}
          >
            <Text style={styles.segText}>게시판</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

/* 스타일 동일 */
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fff" },
  hero: {
    backgroundColor: "#E5FBF3",
    alignItems: "center",
    paddingVertical: 20,
    marginTop: 10,
  },
  avatarImgBig: {
    width: 110,
    height: 110,
    borderRadius: 55,
    marginBottom: 10,
  },
  avatarBig: {
    width: 112,
    height: 112,
    borderRadius: 56,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#AAA",
    marginBottom: 10,
  },
  avatarBigText: { color: "#fff", fontWeight: "800", fontSize: 46 },
  heroTitle: { fontSize: 20, color: "#111", fontWeight: "600" },

  scroll: { flex: 1, marginTop: 16 },
  scrollContent: { paddingHorizontal: SIDE_PAD, paddingBottom: 16 },

  membersCard: {
    backgroundColor: "#fff",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#eee",
  },

  memberItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EFEFEF",
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 12,
    marginVertical: 6,
  },

  memberIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  memberIconImg: {
    width: 36,
    height: 36,
    borderRadius: 10,
    marginRight: 12,
  },
  memberIconText: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 16,
  },
  memberName: { fontSize: 15, color: "#333" },

  bottomFixed: {
    paddingVertical: 14,
    alignItems: "center",
  },

  leaveLabel: {
    color: "#999",
    marginBottom: 30,
    fontSize: 13,
    textDecorationLine: "underline",
  },

  segment: {
    flexDirection: "row",
    backgroundColor: "#F1F2F5",
    padding: 6,
    borderRadius: 24,
  },
  segBtn: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 18 },
  segBtnActive: { backgroundColor: "#3182F6" },
  segText: { color: "#333", fontSize: 13 },
  segTextActive: { color: "#fff", fontWeight: "700" },
});