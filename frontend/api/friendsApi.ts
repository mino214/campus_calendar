// frontend/api/friendsApi.ts
import instance from './axiosInstance';
import type { Friend } from './types';

// 서버가 바로 배열을 주면 그대로, 객체에 감싸주면 data.friends를 반환 (친구 리스트 조회) -> 이미 친구 추가된 상태
export const fetchFriends = async (): Promise<Friend[]> => {
  const res = await instance.get('/friends'); // ★ /users/me/friends 말고 /friends
  const data = res.data;

  // 응답 형태 정규화 (배열 또는 {friends:[...]} 모두 지원)
  const list = Array.isArray(data) ? data : data?.friends ?? [];

  return list.map((it: any) => ({
    friendId: it.friendId ?? it.id ?? it.user_id ?? it.userId,
    nickname: it.nickname ?? it.name ?? `USER_${it.id ?? it.user_id ?? it.userId ?? 'X'}`,
    profileImage: it.profileImage ?? it.avatar ?? null,
  }));
};

// 서버가 바로 배열을 주면 그대로, 객체에 감싸주면 data.friends를 반환 (친구 리스트 조회) -> 미 추가 상태 친구들
export const fetchAddFriends = async (): Promise<Friend[]> => {
  const res = await instance.get('/addfriendsList'); // 
  const data = res.data;

  // 응답 형태 정규화 (배열 또는 {friends:[...]} 모두 지원)
  const list = Array.isArray(data) ? data : data?.friends ?? [];

  return list.map((it: any) => ({
    friendId: it.friendId ?? it.id ?? it.user_id ?? it.userId,
    nickname: it.nickname ?? it.name ?? `USER_${it.id ?? it.user_id ?? it.userId ?? 'X'}`,
    profileImage: it.profileImage ?? it.avatar ?? null,
  }));
};


// api/friendsApi.ts - 친구 삭제
export const deleteFriend = async (friendId: number) => {
  await instance.delete(`/friends/${friendId}`);   
};

// POST /friends - 친구 추가
export const addFriend = async (friendId: number, nickname: string): Promise<void> => {
  await instance.post("/addfriends", { friendId, nickname });
};