import instance from './axiosInstance';
import type { Lecture } from './types';

// 서버가 바로 배열을 주면 그대로, 객체에 감싸주면 data.friends를 반환 (친구 리스트 조회) -> 이미 친구 추가된 상태
export const fetchLectures = async (): Promise<Lecture> => {
    const res = await instance.get('/lectures'); //  추후 주소 변경 필요
    const data = res.data;

    // 응답 형태 정규화 (배열 또는 {friends:[...]} 모두 지원)
    const list = Array.isArray(data) ? data : data?.lectures ?? [];

    return list.map((it: any) => ({
        UniCode : it.UniCode ?? it.uniCode ?? it.uni_code ?? `CODE_${it.id ?? it.user_id ?? it.userId ?? 'X'}`,
        lectureId : it.lectureId ?? it.lectureid ?? it.lecture_id ?? it.id ?? it.user_id ?? it.userId,
        title : it.title ?? it.name ?? `LECTURE_${it.id ?? it.user_id ?? it.userId ?? 'X'}`,
        memo : it.memo ?? it.description ?? null,
        day_of_week : it.day_of_week ?? it.dayOfWeek ?? null,
        start_time : it.start_time ?? it.startTime ?? null,
        end_time : it.end_time ?? it.endTime ?? null,
    }));
}