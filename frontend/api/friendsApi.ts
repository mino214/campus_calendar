// frontend/api/friendsApi.ts
import instance from './axiosInstance';          // postman mock server용 axios 인스턴스
import apiClient from '../components/apiClient'; // 로컬 서버용 axios 인스턴스
import type { Friend } from './types';

// 서버가 바로 배열을 주면 그대로, 객체에 감싸주면 data.friends를 반환 (친구 리스트 조회) -> 이미 친구 추가된 상태
export const fetchFriends = async (): Promise<Friend[]> => {
  const res = await apiClient.get('/users/me/friends'); 
  const data = res.data;

  // 응답 형태 정규화 
  const list = Array.isArray(data) ? data : data?.friends ?? [];

  return list.map((it: any) => ({
    friendId: it.friendId ,
    nickname: it.nickname ,
    profileImage: it.profileImage  ?? null,
  }));
};

// 친구 검색 (친구 추가 후보 조회)
export const fetchAddFriends = async (keyword: string): Promise<Friend[]> => {
  if (!keyword) return [];
  const res = await apiClient.get(`/users/search?userName=${encodeURIComponent(keyword)}`);
  const data = res.data;
  
  return Array.isArray(data)
    ? data.map((it: any) => ({
        friendId: it.userId,     // ✅ userId → friendId
        nickname: it.userName,    // ✅ userName → nickname
        profileImage: it.profileImage ?? null
      }))
    : [];
};


/**
 * 친구 삭제
 * DELETE /users/me/friends/:friendId
 */
export const deleteFriend = async (friendId: number): Promise<void> => {
  await apiClient.delete(`/users/me/friends/${friendId}`);
};

/**
 * 친구 추가
 * POST /users/me/friends
 */
export const addFriend = async (friendId: number, nickname: string): Promise<void> => {
  await apiClient.post('/users/me/friends', { friendId, nickname });
};