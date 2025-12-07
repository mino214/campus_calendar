import React, { useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    StatusBar,
    Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons as Icon } from "@expo/vector-icons";
import { Calendar } from "react-native-calendars";

type DateObject = {
    dateString: string;
    day: number;
    month: number;
    year: number;
    timestamp: number;
};

const { width: SCREEN_W } = Dimensions.get("window");
const s = (n: number) => (SCREEN_W / 393) * n;

export default function SelectDateRangeScreen({ route, navigation }: any) {

    const {
        title,
        groupId,
        memo,
        selectedFriends,
        startTime,
        endTime,
        activityTime,
        promptText
    } = route.params;

    const [startDate, setStartDate] = useState<string | null>(null);
    const [endDate, setEndDate] = useState<string | null>(null);
    const [markedDates, setMarkedDates] = useState<any>({});

    /** 날짜 형식 변환 — LOCAL 기준 (UTC 영향 없음) */
    const formatDate = (date: Date) => {
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, "0");
        const d = String(date.getDate()).padStart(2, "0");
        return `${y}-${m}-${d}`;
    };

    /** yyyy-mm-dd → Date 객체 (LOCAL 기준) */
    const parseDate = (str: string) => {
        const [y, m, d] = str.split("-").map(Number);
        return new Date(y, m - 1, d);
    };

    /** 두 날짜 사이 모든 날짜 구하기 (LOCAL 기준) */
    const getDatesBetween = (start: string, end: string) => {
        const range: string[] = [];
        const startObj = parseDate(start);
        const endObj = parseDate(end);

        let cur = new Date(startObj);

        while (cur <= endObj) {
            range.push(formatDate(cur)); // ← 날짜 밀림 방지 완전 핵심
            cur.setDate(cur.getDate() + 1);
        }
        return range;
    };

    /** 날짜 클릭 */
    const onDayPress = (day: DateObject) => {
        // 시작일 처음 선택하거나, 기존 기간 초기화
        if (!startDate || (startDate && endDate)) {
            setStartDate(day.dateString);
            setEndDate(null);
            setMarkedDates({
                [day.dateString]: {
                    startingDay: true,
                    color: "#007AFF",
                    textColor: "#fff",
                },
            });
            return;
        }

        // 종료일 선택
        const newEndDate = day.dateString;
        setEndDate(newEndDate);

        const range = getDatesBetween(startDate, newEndDate);
        const updatedMarks: any = {};

        range.forEach((date, i) => {
            if (i === 0) {
                updatedMarks[date] = {
                    startingDay: true,
                    color: "#007AFF",
                    textColor: "#fff",
                };
            } else if (i === range.length - 1) {
                updatedMarks[date] = {
                    endingDay: true,
                    color: "#007AFF",
                    textColor: "#fff",
                };
            } else {
                updatedMarks[date] = {
                    color: "#9CC9FF",
                    textColor: "#fff",
                };
            }
        });

        setMarkedDates(updatedMarks);
    };

    /** 다음 버튼 */
    const handleNext = () => {
        if (!startDate || !endDate) {
            alert("시작일과 종료일을 모두 선택해주세요!");
            return;
        }
        navigation.navigate("AppointmentWatingScreen", {
            title,
            groupId,
            memo,
            selectedFriends,
            startTime,
            endTime,
            startDate,
            endDate,
            activityTime,
            promptText
        });
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />

            {/* 상단 뒤로가기 */}
            <View style={styles.backHeader}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Icon name="chevron-back" size={26} color="#000" />
                </TouchableOpacity>
            </View>

            {/* 제목 */}
            <Text style={styles.title}>기간을 정해주세요</Text>
            <Text style={styles.subText}>일주일 이내로 설정하는 것을 추천해요</Text>

            {/* 캘린더 */}
            <Calendar
                markingType="period"
                markedDates={markedDates}
                onDayPress={onDayPress}
                theme={{
                    todayTextColor: "#007AFF",
                    arrowColor: "#007AFF",
                }}
            />

            {/* 다음 버튼 */}
            <TouchableOpacity style={styles.button} onPress={handleNext}>
                <Text style={styles.buttonText}>next</Text>
            </TouchableOpacity>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#fff" },
    backHeader: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 10,
        paddingVertical: 10,
    },
    title: {
        fontSize: 24,
        fontWeight: "bold",
        textAlign: "center",
        marginVertical: 16,
    },
    subText: {
        alignSelf: "center",
        color: "gray",
        fontSize: 10,
        fontWeight: "600",
        marginBottom: 10,
    },
    button: {
        alignSelf: "center",
        width: "40%",
        height: 45,
        backgroundColor: "#007AFF",
        borderRadius: 12,
        justifyContent: "center",
        alignItems: "center",
        marginVertical: 40,
    },
    buttonText: {
        color: "white",
        fontSize: 18,
        fontWeight: "600",
    },
});