import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Dimensions,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons as Icon } from "@expo/vector-icons";
import { StatusBar } from "react-native";

const { width: SCREEN_W } = Dimensions.get("window");
const s = (n: number) => (SCREEN_W / 393) * n;

export default function AppointmentPickPlan({ route, navigation }: any) {
    const { title, memo, selectedFriends, groupId } = route.params;
    const insets = useSafeAreaInsets();
    const [selected, setSelected] = useState<"auto" | "manual" | null>(null);

    const NextButton = () => {
        if (!selected) {
            alert("방식을 선택해주세요!");
            return;
        }
        if (selected === "auto") {
            navigation.navigate("AppointmentRecommendTime", {
                title,
                memo,
                selectedFriends,
                groupId
            });
        } else {
            navigation.navigate("AppointmentUserPickTime", {
                title,
                memo,
                selectedFriends,
                groupId
            });
        }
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
                <Text style={styles.title}>시간을 정할게요</Text>
            </View>

            {/* 자동 추천 버튼 */}
            <TouchableOpacity
                style={[
                    styles.optionButton,
                    selected === "auto" && styles.optionButtonActive,
                ]}
                onPress={() => setSelected("auto")}
            >
                <Text
                    style={[
                        styles.optionText,
                        selected === "auto" && styles.optionTextActive,
                    ]}> 시간표 추천해주세요 </Text>
                <Text style={[styles.subText,
                selected === "auto" && styles.subTextWhite,
                ]}>CC가 최적의 시간을 찾아드려요</Text>
            </TouchableOpacity>

            {/* 직접 정하기 버튼 */}
            <TouchableOpacity
                style={[
                    styles.optionButton,
                    selected === "manual" && styles.optionButtonActive,
                ]}
                onPress={() => setSelected("manual")}
            >
                <Text
                    style={[
                        styles.optionText,
                        selected === "manual" && styles.optionTextActive,
                    ]}> 직접 정할래요 </Text>
                <Text style={[styles.subText,
                selected === "manual" && styles.subTextWhite,
                ]}>사용자가 직접 일정을 선택해요</Text>
            </TouchableOpacity>

            {/* 다음 버튼 */}
            <TouchableOpacity
                style={[styles.nextButton, { bottom: insets.bottom + 20 }]}
                onPress={NextButton}
            >
                <Text style={styles.buttonText}>next</Text>
            </TouchableOpacity>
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
    },
    container: { flex: 1, backgroundColor: "#FFFFFF" },
    innerContainer: {
        alignItems: "center",
        paddingVertical: 10,
    },
    title: {
        fontSize: 30,
        fontWeight: "bold",
        color: "#111827",
        marginBottom: 100,
    },
    nextButton: {
        position: "absolute",
        alignSelf: "center",
        width: "40%",
        height: 45,
        backgroundColor: "#007AFF",
        borderRadius: 12,
        justifyContent: "center",
        alignItems: "center",
    },
    buttonText: {
        color: "#FFFFFF",
        fontSize: 18,
        fontWeight: "600",
    },
    optionButton: {
        marginTop: s(30),
        alignSelf: "center",
        width: "80%",
        borderRadius: 12,
        paddingVertical: 14,
        alignItems: "center",
        marginBottom: s(20),
        backgroundColor: "#E5E7EB",
    },
    optionButtonActive: {
        backgroundColor: "#3b82f6",
    },
    optionText: {
        fontSize: 18,
        fontWeight: "600",
        color: "#111827",
    },
    optionTextActive: {
        color: "#fff",
    },
    subText: {
        fontSize: 12,
        color: "#6b7280",
        marginTop: 4,
    },
    subTextWhite: {
        fontSize: 12,
        color: "#fff",
        marginTop: 4,
    },
});