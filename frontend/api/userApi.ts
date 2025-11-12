import instance from './axiosInstance';
import apiClient from '../components/apiClient';
import type { User } from './types';

/** 현재 로그인한 사용자의 정보를 서버에서 받아옴(예외처리 필요) */
export const fetchCurrentUser = async (): Promise<User> => {
    const res = await instance.get('/user/me');
    const it = res.data;

    return {
        userId: it.userId ,
        nickname: it.nickname,
        profileImage: it.profileImage ?? null,
        email: it.email,
    };
};

//** 유저 이미지 가져오기 */
export const fetchProfileImageUrl = async (): Promise<string> => {
  try {
    const res = await apiClient.get('/user/me');
    const it = res.data;
    return it.profileImage ?? it.avatar ?? "https://fastly.picsum.photos/id/845/250/250.jpg?hmac=2l7QArh4UKul2qF-JvTjaBu3-WF2KpKBgpBALmFoxWY"; // 기본 이미지
  } catch (err) {
    console.error("프로필 이미지 가져오기 실패:", err);
    return "https://via.placeholder.com/150"; // fallback
  }
};

//** 유저 day 스케줄 가져오기 */
export const fetchUserDaySchedule = async (date: string): Promise<any> => {
    try {
        const res = await instance.get(`/users/me/schedules/${date}/day`);
        const it = res.data;
        return {
            scheduleId : it.scheduleId ?? it.id ?? 0,
            category : it.category ?? 'general',
            title : it.title ?? it.name ?? 'Untitled',
            memo : it.memo ?? '',
            day_of_week : it.day_of_week ?? 0,
            start_time : it.start_time ?? '',
            end_time : it.end_time ?? '',
        }
    } catch (err) {
        console.error("유저 day 스케줄 가져오기 실패:", err);
        return [];
    }
}