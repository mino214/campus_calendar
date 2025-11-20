import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, ScrollView, Dimensions, ActivityIndicator, Modal, TouchableOpacity } from 'react-native';
import { differenceInMinutes } from 'date-fns';

import { fetchWeeklySchedule, ScheduleItem } from '../../api/scheduleApi/getFriendSchedule';

// 화면의 너비
const { width: screenWidth } = Dimensions.get('screen');

// 시간표 레이아웃 상수 (내 GridTimetable이랑 똑같이)
const HOUR_HEIGHT = 60;
const TIME_LABEL_WIDTH = 25;
const DAYS = ['월', '화', '수', '목', '금', '토', '일'];
const START_HOUR = 9;
const END_HOUR = 21;

// 좌측 시간(9~21) 렌더링
const renderTimeLabels = () => {
    const labels = [];
    for (let i = START_HOUR; i <= END_HOUR; i++) {
        labels.push(
            <View key={`time-${i}`} style={styles.timeLabel}>
                <Text style={styles.timeText}>{i}</Text>
            </View>
        );
    }
    return labels;
};

type Props = {
    startDate: Date;
    friendId: number;
};

export default function FriendGridTimetable({ startDate, friendId }: Props) {
    const [scheduleData, setScheduleData] = useState<ScheduleItem[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    const [selectedItem, setSelectedItem] = useState<ScheduleItem | null>(null);

    useEffect(() => {
        const loadScheduleData = async () => {
            try {
                const data = await fetchWeeklySchedule(friendId, startDate);
                setScheduleData(data);
                console.log('친구 시간표 데이터:', data);
            } catch (err) {
                console.log(err);
                setError('시간표를 불러오는 데 실패했습니다. 다시 시도해주세요.');
            } finally {
                setIsLoading(false);
            }
        };
        loadScheduleData();
    }, [friendId, startDate]);

    const renderClassBlocks = () => {
        const dayColumnWidth = (screenWidth - TIME_LABEL_WIDTH) / DAYS.length;

        return scheduleData.map((item) => {
            const {
                id,
                title,
                memo, 
                type,
                dayOfWeek: day_of_week,
                startTime: start_time,
                endTime: end_time,
               
            } = item;

            const newStartTime = new Date(start_time);
            const newEndTime = new Date(end_time);

            // 시작 시각 기준 offset
            const minDifference =
                (newStartTime.getHours() - START_HOUR) * 60 + newStartTime.getMinutes();

            const duration = differenceInMinutes(newEndTime, newStartTime);
            const top = minDifference * (HOUR_HEIGHT / 60);
            const left = day_of_week * dayColumnWidth;
            const height = duration * (HOUR_HEIGHT / 60);

            return (
                <TouchableOpacity
                    key={`${id}-${day_of_week}-${start_time}-${end_time}`}
                    activeOpacity={0.8}
                    onPress={() => setSelectedItem(item)}
                    style={[
                        styles.classBlock,
                        {
                            top,
                            left,
                            height,
                            width: dayColumnWidth - 2,
                            backgroundColor: type ==='lecture' ? '#90EE90' : '#4dabf7', // 파란색 배경
                        },
                    ]}>
                    <View style={{ flex: 1, justifyContent: 'space-between' }}>
                        <Text style={styles.classNameText} numberOfLines={2} ellipsizeMode='tail'>
                            {title}
                        </Text>
                        {!!memo && (
                            <Text style={styles.classLocationText} numberOfLines={1} ellipsizeMode='tail'>
                                {memo}
                            </Text>
                        )}
                    </View>
                </TouchableOpacity>
            );
        });
    };

    if (isLoading) {
        return (
            <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
                <ActivityIndicator size="large" />
            </View>
        );
    }

    if (error) {
        return (
            <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
                <Text>{error}</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.body}>
                    {/* 좌측 시간 */}
                    <View style={styles.timeColumn}>{renderTimeLabels()}</View>

                    {/* 그리드 + 블록 */}
                    <View style={styles.gridContainer}>
                        {/* 가로선 */}
                        {Array.from({ length: END_HOUR - START_HOUR + 1 }).map((_, i) => (
                            <View
                                key={`line-${i}`}
                                style={[styles.horizontalLine, { top: i * HOUR_HEIGHT }]}
                            />
                        ))}
                        {renderClassBlocks()}
                    </View>
                </View>
            </ScrollView>

            <Modal
                visible={!!selectedItem}
                transparent
                animationType="slide"
                onRequestClose={() => setSelectedItem(null)}
            >
                <View style={styles.sheetOverlay}>
                    <TouchableOpacity
                        style={{ flex: 1 }}
                        activeOpacity={1}
                        onPress={() => setSelectedItem(null)}
                    />

                    <View style={styles.bottomSheet}>
                        <View style={styles.sheetHandler} />

                        <Text style={styles.sheetTitle}>{selectedItem?.title}</Text>

                        <View style={styles.sheetSection}>
                            <Text style={styles.sheetLabel}>시간</Text>
                            <Text style={styles.sheetValue}>
                                {new Date(selectedItem?.startTime || '').toLocaleString()}
                                {"\n"} ~ {""} {"\n"}
                                {new Date(selectedItem?.endTime || '').toLocaleString()}
                            </Text>
                        </View>

                        {selectedItem?.memo ? (
                            <View style={styles.sheetSection}>
                                <Text style={styles.sheetLabel}>메모</Text>
                                <Text style={styles.sheetValue}>{selectedItem.memo}</Text>
                            </View>
                        ) : null}

                        <TouchableOpacity
                            style={styles.sheetCloseButton}
                            onPress={() => setSelectedItem(null)}
                        >
                            <Text style={styles.sheetCloseText}>닫기</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>


        </View>
    );
}

// 스타일 (기존 GridTimetable에서 그대로 복사한 버전)
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    body: {
        flexDirection: 'row',
    },
    timeColumn: {
        width: TIME_LABEL_WIDTH,
        paddingHorizontal: 5,
    },
    timeLabel: {
        height: HOUR_HEIGHT,
        justifyContent: 'flex-start',
        alignItems: 'center',
    },
    timeText: {
        fontSize: 12,
        color: '#888',
    },
    gridContainer: {
        flex: 1,
        position: 'relative',
    },
    classBlock: {
        position: 'absolute',
        borderRadius: 8,
        padding: 6,
        margin: 1,
        overflow: 'hidden',
    },
    classNameText: {
        fontSize: 13,
        fontWeight: 'bold',
        color: '#fff',
    },
    classLocationText: {
        fontSize: 11,
        color: '#fff',
    },
    horizontalLine: {
        position: 'absolute',
        width: '100%',
        height: 1,
        backgroundColor: '#f0f0f0',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.35)',
        justifyContent: 'center',
        alignItems: 'center',
    },

    modalBox: {
        width: '80%',
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 16,
        elevation: 6,
    },

    modalTitle: {
        fontSize: 20,
        fontWeight: '700',
        marginBottom: 10,
    },
    modalLabel: {
        fontSize: 13,
        fontWeight: '600',
        marginTop: 12,
        color: '#666',
    },
    modalText: {
        fontSize: 14,
        marginTop: 4,
        color: '#222',
        lineHeight: 20,
    },
    closeButton: {
        marginTop: 20,
        backgroundColor: '#4285F4',
        paddingVertical: 10,
        borderRadius: 10,
    },
    closeButtonText: {
        color: '#fff',
        textAlign: 'center',
        fontWeight: '600',
        fontSize: 16,
    },
    sheetOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.35)',
        justifyContent: 'flex-end',
    },

    bottomSheet: {
        width: '100%',
        backgroundColor: '#fff',
        padding: 20,
        borderTopLeftRadius: 18,
        borderTopRightRadius: 18,

        shadowColor: '#000',
        shadowOpacity: 0.2,
        shadowOffset: { width: 0, height: -3 },
        shadowRadius: 10,
        elevation: 20,
    },

    sheetHandler: {
        width: 50,
        height: 5,
        backgroundColor: '#ccc',
        borderRadius: 3,
        alignSelf: 'center',
        marginBottom: 15,
    },

    sheetTitle: {
        fontSize: 20,
        fontWeight: '700',
        marginBottom: 10,
    },

    sheetSection: {
        marginTop: 15,
    },

    sheetLabel: {
        fontSize: 13,
        color: '#888',
        marginBottom: 5,
    },

    sheetValue: {
        fontSize: 15,
        fontWeight: '500',
        color: '#333',
        lineHeight: 22,
    },

    sheetCloseButton: {
        marginTop: 20,
        backgroundColor: '#4285F4',
        paddingVertical: 12,
        borderRadius: 12,
    },

    sheetCloseText: {
        color: '#fff',
        fontSize: 16,
        textAlign: 'center',
        fontWeight: '600',
    }
});