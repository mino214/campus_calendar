
import apiClient from '../components/apiClient';
import type { MeUser } from './types';

/** 현재 로그인한 사용자의 정보를 서버에서 받아옴(예외처리 필요) */
export const fetchCurrentUser = async (): Promise<MeUser> => {
    const res = await apiClient.get('/users/me');
    const it = res.data;
    console.log("raw /user/me response:", res.data);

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
    const res = await apiClient.get('/users/me');
    const it = res.data;
    return it.profileImage ?? "https://fastly.picsum.photos/id/845/250/250.jpg?hmac=2l7QArh4UKul2qF-JvTjaBu3-WF2KpKBgpBALmFoxWY"; // 기본 이미지
  } catch (err) {
    console.error("프로필 이미지 가져오기 실패:", err);
    return "https://fastly.picsum.photos/id/845/250/250.jpg?hmac=2l7QArh4UKul2qF-JvTjaBu3-WF2KpKBgpBALmFoxWY"; // fallback
  }
};

// Logout
export const logout = async (): Promise<void> => {
  try {
    await apiClient.post("/auth/logout");
  } catch (e) {
    console.warn("로그아웃 API 실패, 무시:", e);
  }
};

// Delete account
export const deleteMe = async (): Promise<void> => {
  await apiClient.delete("/users/me");
};
