import React, { useMemo, useState } from "react";
import {
    Dimensions,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons as Icon } from '@expo/vector-icons';
import { createNativeStackNavigator } from '@react-navigation/native-stack'


export default function FriendsList({ navigation }: any) {

    return (
        <SafeAreaView style={styles.safe}>

            {/* 상단 헤더 뒤로 가기 */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Icon name="chevron-back" size={26} color="#000" />
                </TouchableOpacity>
            </View>

            <Text style={styles.title}>친구 관리</Text>

            {/* 하단 탭바 */}
            <View style={styles.tabBar}>
                <TouchableOpacity
                    onPress={() => navigation.navigate("FriendsList")}>
                    <Icon name="people-outline" size={28} color="#000" />
                    <Text style={styles.tabBarText}>친구</Text>
                </TouchableOpacity>

                <TouchableOpacity>
                    <Icon name="person-add-outline" size={28} color="#000" />
                    <Text style={styles.tabBarText}> 그룹</Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => navigation.navigate("MainPage")}>
                    <Icon name="home-outline" size={28} color="#000" />
                    <Text style={styles.tabBarText}>   홈</Text>
                </TouchableOpacity>

                <TouchableOpacity>
                    <Icon name="calendar-outline" size={28} color="#000" />
                    <Text style={styles.tabBarText}>내시간표</Text>
                </TouchableOpacity>

                <TouchableOpacity>
                    <Icon name="menu-outline" size={28} color="#000" />
                    <Text style={styles.tabBarText}>더보기</Text>
                </TouchableOpacity>

            </View>
        </SafeAreaView>
    );
}



const styles = StyleSheet.create({
    safe: {
        flex: 1,
        backgroundColor: "#fff",
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 10,
        paddingVertical: 10,
        borderBottomWidth: 0,
        borderBottomColor: "#eee",
    },

    title: { marginTop: 40, fontSize: 30, textAlign: "center", opacity: 0.8 },

    tabBar: {
        flexDirection: "row",
        justifyContent: "space-around",
        alignItems: "center",
        borderTopWidth: 1,
        borderColor: "#ddd",
        paddingVertical: 10,
    },
    tabBarText: {
        fontSize: 12, fontWeight: "500", color: "#000000"
    },

});
