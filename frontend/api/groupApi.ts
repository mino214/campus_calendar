import apiClient from '../components/apiClient'; // 로컬 서버용 axios 인스턴스
import type { GroupComment, GroupMember, UserGroup } from './types';

// 그룹 관련 

// GET: /users/me/groups 조회
export const fetchGroups = async (): Promise<UserGroup[]> => {
  const res = await apiClient.get('/users/me/groups'); 
  const data = res.data;

  // 응답 형태 정규화 
  const list = Array.isArray(data) ? data : data?.groups ?? [];

  return list.map((it: any) => ({
    groupId: Number(it.groupId ?? it.group_id ?? it.id),
    groupName: it.groupName ?? it.name,
    profileImage: it.profileImage ?? it.profile_image ?? null,
    description: it.description ?? null,
  }));
};

// POST /groups 생성
export const createGroup = async (name: string, description: string, profileImage: string | null) => {
  const body = {
    name,
    description,
    profileImage,
  };
  const res = await apiClient.post('/groups', body);
  return res.data; // created group info
};

// PUT /groups/:groupId 수정
export const updateGroup = async (
  groupId: number,
  name: string,
  description: string,
  profileImage: string | null
) => {
  const body = {
    name,
    description,
    profileImage,
  };

  const res = await apiClient.put(`/groups/${groupId}`, body);

  return res.data; 
};

// 그룹 멤버 관련 

// GET /groups/:groupId/members
export const fetchGroupMembers = async (groupId: number): Promise<GroupMember[]> => {
  const res = await apiClient.get(`/groups/${groupId}/members`);
  const data = res.data;

  const list = Array.isArray(data)
    ? data
    : data?.members 
      ?? data?.groupMembers
      ?? data?.data
      ?? [];

  return list.map((it: any) => ({
    id: it.id,
    nickname: it.nickname,
    profileImage: it.profileImage ?? it.profile_image ?? null,
  }));
};


// POST /groups/:groupId/members
export const addGroupMembers = async (groupId: number, memberIds: number[]): Promise<void> => {
  await apiClient.post(`/groups/${Number(groupId)}/members`, {
    memberIds: memberIds ?? [],
  });
};

// DELETE /groups/:groupId/members/me
export const leaveGroup = async (groupId: number): Promise<void> => {
  await apiClient.delete(`/groups/${groupId}/members/me`);
};

// 그룹 일정 관련

// GET /groups/:groupId/schedules/:startTime

// GET /groups/:groupId/schedules/:scheduleId/members 

// POST /groups/:groupId/schedules

// PUT /groups/:groupId/schedules/:scheduleId 

// DELETE /groups/:groupId/schedules/:scheduleId

// 그룹 게시판 관련 

// 댓글 목록 조회 : GET /groups/:groupId/comments
export async function fetchComments(groupId: number): Promise<GroupComment[]> {
  const res = await apiClient.get(`/groups/${groupId}/comments`);
  return res.data;
}

// 댓글 작성 : POST /groups/:groupId/comments
export async function createComment(groupId: number, content: string) {
  const res = await apiClient.post(`/groups/${groupId}/comments`, {
    content
  });
  return res.data;
}

// 댓글 수정 : PUT /groups/:groupId/comments/:commentId
export async function updateComment(
  groupId: number,
  commentId: number,
  content: string
) {
  const res = await apiClient.put(
    `/groups/${groupId}/comments/${commentId}`,
    { content }
  );
  return res.data;
}

// 댓글 삭제 DELETE /groups/:groupId/comments/:commentId
export async function deleteComment(
  groupId: number,
  commentId: number
) {
  const res = await apiClient.delete(
    `/groups/${groupId}/comments/${commentId}`
  );
  return res.data;
}
