//  알람 기능 구현할 API 파일
import apiClient from '../components/apiClient'; // 로컬 서버용 axios 인스턴스
import type { Alarm, Notice } from './types';

// GET : /users/me/alarms -> 알람 가져오기 
// req : access_token
// res : { [ ( id, type, groupId, appointmentId? )* ] }
// AlarmApi.ts
export const fetchUserAlarms = async (): Promise<Alarm[]> => {
    const res = await apiClient.get('/users/me/alarms');
    const list = Array.isArray(res.data) ? res.data : res.data?.alarms ?? [];

    return list.map((it: any) => ({
        id: Number(it.id),
        type: it.type,
        groupId: Number(it.groupId ?? it.group_id),
        appointmentId:
            it.appointmentId !== undefined
                ? Number(it.appointmentId)
                : it.appointment_id !== undefined
                    ? Number(it.appointment_id)
                    : null,
    }));
};

// GET : /groups/:groupId/alarms -> 그룹 알람 
// res : { [ ( id, type, groupId, appointmentId? )* ] }
// 설명 : 해당 그룹의 알람들을 보냄
export const fetchGroupAlarms = async (groupId: number): Promise<Alarm[]> => {
    const res = await apiClient.get(`/groups/${groupId}/alarms`);
    const data = res.data;

    const list = Array.isArray(data) ? data : data?.alarms ?? [];

    return list.map((it: any) => ({
        id: it.id,
        type: it.type as 'notice_changed' | 'appointment_created' | 'appointment_confirmed',
        groupId: Number(it.group_id),
        appointmentId: it.appointment_id ?? null,
        noticeId: it.notice_id ?? null, // ← 공지 알람 대응 (없으면 null)
    }));
};

// Get : /groups/{groupId}/notice  
// res : { content } 
// 설명 : 해당 그룹의 공지사항 내용을 가져옴
export const fetchGroupNotice = async (groupId: number): Promise<Notice | null> => {
    const res = await apiClient.get(`/groups/${groupId}/notice`);
    const it = res.data;

    if (!it) return null;

    return {
        id: it.id,
        groupId: Number(it.groupId ?? it.group_id),
        content: it.content ?? "",
        createdAt: it.created_at ?? null,
    };
};

// Post : /groups/{groupId}/notice 
// req  : { content }
// 설명  : 공지 알람을 보냄 
export const addNotice = async (groupId: number, content: string): Promise<void> => {
    await apiClient.post(`/groups/${groupId}/notice`, { content });
};

// 알람 삭제 api 필요