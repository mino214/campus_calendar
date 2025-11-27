import apiClient from '../components/apiClient'; // 로컬 서버용 axios 인스턴스
import type { GroupComment, GroupMember, UserGroup, ScheduleItem, PostSchedule } from './types';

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
export const fetchGroupSchedules = async (
  groupId: number,
  startTime: string
): Promise<ScheduleItem[]> => {
  const res = await apiClient.get(`/groups/${groupId}/schedules/${startTime}`);
  const data = res.data;

  // 응답이 현재 바로 배열로 오니까 이대로 처리
  const list = Array.isArray(data)
    ? data
    : data?.schedules ?? data?.data ?? [];

  return list.map((it: any) => ({
    id: Number(it.id),
    title: it.title,
    memo: it.memo ?? "",
    day_of_week: Number(it.dayOfWeek ?? it.day_of_week),
    // ISO 문자열 그대로 보관 (화면에서 파싱)
    start_time: it.startTime ?? it.start_time,
    end_time: it.endTime ?? it.end_time,
  }));
};

// GET /groups/:groupId/schedules/:scheduleId/members 
export const fetchScheduleMembers = async (
  groupId: number,
  scheduleId: number
) => {
  const res = await apiClient.get(
    `/groups/${groupId}/schedules/${scheduleId}/members`
  );

  const data = res.data;

  const list = Array.isArray(data)
    ? data
    : data?.members ?? data?.data ?? [];

  // 멤버 타입은 GroupMember와 동일할 가능성 높음
  return list.map((it: any) => ({
    id: Number(it.id),
    nickname: it.nickname,
    profileImage: it.profileImage ?? it.profile_image ?? null,
  }));
};

// POST /groups/:groupId/schedules
export const createGroupSchedule = async (
  groupId: number,
  payload: PostSchedule
): Promise<ScheduleItem> => {
  const res = await apiClient.post(`/groups/${groupId}/schedules`, payload);
  const it = res.data;

  return {
    id: Number(it.id),
    title: it.title,
    memo: it.memo ?? "",
    day_of_week: Number(it.day_of_week ?? it.dayOfWeek),
    start_time: it.start_time ?? it.startTime,
    end_time: it.end_time ?? it.endTime,
  };
};

// PUT /groups/:groupId/schedules/:scheduleId 
export const updateGroupSchedule = async (
  groupId: number,
  scheduleId: number,
  payload: PostSchedule
): Promise<ScheduleItem> => {
  const res = await apiClient.put(
    `/groups/${groupId}/schedules/${scheduleId}`,
    payload
  );
  const it = res.data;

  return {
    id: Number(it.id),
    title: it.title,
    memo: it.memo ?? "",
    day_of_week: Number(it.day_of_week ?? it.dayOfWeek),
    start_time: it.start_time ?? it.startTime,
    end_time: it.end_time ?? it.endTime,
  };
};

// DELETE /groups/:groupId/schedules/:scheduleId
export const deleteGroupSchedule = async (
  groupId: number,
  scheduleId: number
): Promise<void> => {
  await apiClient.delete(`/groups/${groupId}/schedules/${scheduleId}`);
};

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
