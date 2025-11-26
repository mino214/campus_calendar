import { useEffect, useState } from "react";
import React from "react";
import {
    useWindowDimensions,
    Image,
    Platform,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    ActivityIndicator,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import * as Google from "expo-auth-session/providers/google";
import * as WebBrowser from "expo-web-browser";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { makeRedirectUri } from "expo-auth-session";

const LogoImage = require("../../../assets/images/main-icon.png"); // 메인 일러스트

export default function AppointmentFinish({ navigation}: any) {
    
    const { width: SCREEN_W, height: SCREEN_H } = useWindowDimensions();
    const scale = (n: number) => (SCREEN_W / 393) * n;
    const HERO_AREA_HEIGHT = SCREEN_H * 0.6;
    const insets = useSafeAreaInsets();

    return (

        <SafeAreaView style={styles.safe}>
            <StatusBar barStyle="dark-content" />
            <View style={[styles.container, { paddingVertical: scale(5) }]}>
                {/* 상단 콘텐츠 영역 */}
                <View style={[styles.heroArea, { height: HERO_AREA_HEIGHT }]}>
                    <Image
                        source={LogoImage}
                        style={[
                            styles.hero,
                            { width: SCREEN_W * 1.0, height: SCREEN_W * 1.0, marginBottom: scale(20) },
                        ]}
                        resizeMode="contain"
                        accessible
                        accessibilityLabel="Campus Calendar illustration"
                    />
                    <View style={styles.copyWrap}>
                        <Text style={[styles.copy, { fontSize: scale(24), lineHeight: scale(32) }]}>
                            그룹 일정이{`\n`}생성되었습니다!
                        </Text>
                    </View>
                </View>
            </View>

            {/* 다음 버튼 */}
            <TouchableOpacity
                style={[styles.nextButton, { bottom: insets.bottom + 100 }]}
                onPress={() => navigation.navigate('GroupMain')}
            >
                <Text style={styles.buttonText}>Finish</Text>
            </TouchableOpacity>
        </SafeAreaView>
    )
}

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: "#FFFFFF" },
    container: {
        flex: 1,
        justifyContent: "space-between", // 상단과 하단 영역 분리
        alignItems: "center",
        width: "100%",
    },
    heroArea: {
        marginTop: 30,
        justifyContent: "center",
        alignItems: "center",
        width: "100%",
    },
    hero: {
        // width/height는 인라인에서 계산해서 넘겨줌 (반응형)
        borderRadius: 8,
    },
    copyWrap: {
        alignItems: "center",
        paddingVertical: 15,
    },
    copy: {
        textAlign: "center",
        color: "#000000",
    },
    brand: {
        fontWeight: "700",
    },
    divider: {
        height: StyleSheet.hairlineWidth,
        backgroundColor: "#00000033",
    },
    nextButton: {
    position: "absolute",
    alignSelf: "center",
    width: "50%",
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
});


