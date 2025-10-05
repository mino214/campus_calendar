// frontend/api/friendsApi.ts
import instance from './axiosInstance';
import type { Friend } from './types';

// 서버가 바로 배열을 주면 그대로, 객체에 감싸주면 data.friends를 반환
export const fetchFriends = async (): Promise<Friend[]> => {
  const res = await instance.get('/friends'); // ★ /users/me/friends 말고 /friends
  const data = res.data;
  // 응답 형태 정규화 (배열 또는 {friends:[...]} 모두 지원)
  const list = Array.isArray(data) ? data : data?.friends ?? [];
  // 키 이름이 friendId/nickname이 아닐 수도 있으니 변환(안 맞으면 콘솔 로그로 형태 확인)
  return list.map((it: any) => ({
    friendId: it.friendId ?? it.id ?? it.user_id ?? it.userId,
    nickname: it.nickname ?? it.name ?? `USER_${it.id ?? it.user_id ?? it.userId ?? 'X'}`,
    profileImage: it.profileImage ?? it.avatar ?? null,
  }));
};

// 필요하면 삭제/추가도 모킹 경로에 맞춰 수정
export const deleteFriend = async (friendId: number) => {
  await instance.delete(`/friends/${friendId}`);
};