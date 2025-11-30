// MainAlert.tsx
import React, { useEffect, useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons as Icon } from "@expo/vector-icons";

import type { Alarm, UserGroup } from "../../api/types";
import { fetchUserAlarms } from "../../api/AlarmApi";
import { fetchGroups } from "../../api/groupApi";

export default function MainAlert({ navigation }: any) {
  const [alarmData, setAlarmData] = useState<Alarm[]>([]);
  const [UserGroupsData, setGroupsData] = useState<UserGroup[]>([]);
  const [loading, setLoading] = useState(true);

  /** 로딩 */
  useEffect(() => {
    const load = async () => {
      try {
        const alarms = await fetchUserAlarms();
        const groups = await fetchGroups();

        // 숫자로 변환
        setAlarmData(alarms.map(a => ({ ...a, groupId: Number(a.groupId) })));
        setGroupsData(groups.map(g => ({ ...g, groupId: Number(g.groupId) })));
      } catch (e) {
        console.log("알람/그룹 로딩 오류:", e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  /** 그룹 매핑 */
  const groupsMap = useMemo(
    () => new Map(UserGroupsData.map(g => [g.groupId, g])),
    [UserGroupsData]
  );

  const onPressItem = (item: any) => {
    const { groupId, appointmentId, type } = item;

    console.log("눌린 그룹 ID:", groupId);
    console.log("알람 타입:", type);
    console.log("appointmentId:", appointmentId);

    if (type === "notice_changed") {
      navigation.navigate("GroupAlertPage", { groupId });
    } else if (type === "appointment_created") {

      
      if (!appointmentId) {
        console.warn("appointmentId 없음 → 투표 화면으로 이동 불가");
        return;
      }

      navigation.navigate("GroupVoteScreen", {
        groupId,
        appointmentId,
        
      });
    }
  };

  /** 알람 + 그룹 병합 */
  const mergedAlarms = useMemo(() => {
    if (alarmData.length === 0 || UserGroupsData.length === 0) return [];

    return alarmData.map((alarm) => {
      const group = groupsMap.get(alarm.groupId);

      return {
        id: alarm.id,
        groupId: alarm.groupId,
        appointmentId: alarm.appointmentId,
        type: alarm.type,
        label: group?.groupName?.[0] ?? "?",
        text:
          alarm.type === "appointment_created"
            ? `${group?.groupName ?? "알 수 없는 그룹"}에서 약속이 생성되었습니다.`
            : alarm.type === "notice_changed"
              ? `${group?.groupName ?? "알 수 없는 그룹"}의 공지가 업데이트되었습니다.`
              : `${group?.groupName ?? "알 수 없는 그룹"} 알림`,
        color: "#efefef",
        labelColor: "#4CAF50",
      };
    });
  }, [alarmData, UserGroupsData, groupsMap]);

  /** 렌더 */
  const renderItem = ({ item }: any) => (
    <TouchableOpacity
      style={[styles.alertItem, { backgroundColor: item.color }]}
      onPress={() => onPressItem(item)} 
    >
      <View style={[styles.labelCircle, { backgroundColor: item.labelColor }]}>
        <Text style={styles.labelText}>{item.label}</Text>
      </View>
      <Text style={styles.alertText}>{item.text}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safe}>
      {/* 뒤로가기 */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="chevron-back" size={26} color="#000" />
        </TouchableOpacity>
      </View>

      <View style={styles.header2}>
        <Text style={styles.title}>알람</Text>
      </View>

      {/* 리스트 */}
      <FlatList
        contentContainerStyle={styles.listWrap}
        data={mergedAlarms}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        ListEmptyComponent={
          <View style={{ padding: 40, alignItems: "center" }}>
            <Text style={{ fontSize: 20, color: "#888" }}>
              도착한 알람이 없습니다.
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fff" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  header2: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 35,
    fontWeight: "500",
    color: "#000",
  },
  listWrap: {
    padding: 20,
  },
  alertItem: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    minHeight: 60,
  },
  labelCircle: {
    minWidth: 32,
    minHeight: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  labelText: { color: "#fff", fontWeight: "700", fontSize: 14 },
  alertText: {
    flex: 1,
    fontSize: 14,
    color: "#333",
    fontWeight: "500",
  },
});