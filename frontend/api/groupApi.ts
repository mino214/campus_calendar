import apiClient from '../components/apiClient'; // 로컬 서버용 axios 인스턴스

import type {
  GroupComment,
  GroupMember,
  GroupSchedule,
  UserGroup,
  CreateGroupScheduleDto,
  UpdateGroupScheduleDto,
} from './types';


// 로컬 시간 문자열(예: "2025-11-26T09:00:00") → UTC ISO 문자열로 변환
function toUtcIso(local: string | undefined | null): string | null {
  if (!local) return null;
  const d = new Date(local); // 이 시점에서는 기기 로컬 타임으로 해석됨
  return d.toISOString();    // 항상 UTC 기준 ISO 문자열로 변환
}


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
import { format } from 'date-fns'; // 상단 import 추가

export const fetchGroupSchedules = async (
  groupId: number,
  startTime: Date
): Promise<GroupSchedule[]> => {
  // 날짜를 YYYY-MM-DD 형식의 문자열로 변환 (서버가 원하는 형식에 맞춰야 함)
  const dateString = format(startTime, 'yyyy-MM-dd'); 
  
  // URL에 변환된 문자열 사용
  const res = await apiClient.get(`/groups/${groupId}/schedules/${dateString}`);
  const data = res.data;

  const list = Array.isArray(data)
    ? data
    : data?.schedules ?? data?.data ?? [];

  return list.map((it: any) => ({
    id: Number(it.id),
    title: it.title,
    memo: it.memo ?? null,
    dayOfWeek: Number(it.dayOfWeek ?? it.day_of_week),
    startTime: it.startTime ?? it.start_time,         
    endTime: it.endTime ?? it.end_time,                
  }));
};

// POST /groups/:groupId/schedules
export async function createGroupSchedule(
  groupId: number,
  body: CreateGroupScheduleDto
) {
  const payload = {
    schedule: {
      title: body.title,
      memo: body.memo ?? null,
      dayOfWeek: body.dayOfWeek,
      startTime: toUtcIso(body.startTime),
      endTime: toUtcIso(body.endTime),
    },
    members: body.members.map((m) => ({
      userId: m.userId,
    })),
  };

  console.log("=== FINAL SEND PAYLOAD ===");
  console.log(JSON.stringify(payload, null, 2));

  const res = await apiClient.post(`/groups/${groupId}/schedules`, payload);
  return res.data;
}

// PUT /groups/:groupId/schedules/:scheduleId 
export async function updateGroupSchedule(
  groupId: number,
  scheduleId: number,
  body: UpdateGroupScheduleDto
) {
  const cleanMembers = body.members
    ? body.members
        .filter((m) => m.userId !== null && m.userId !== undefined) // 1. 값이 있는 것만 남김
        .map((m) => ({
          userId: m.userId
        }))
    : [];
  
  const payload = {
    schedule: {
      title: body.title,
      memo: body.memo ?? null,
      // dayOfWeek: body.dayOfWeek,
      startTime: body.startTime ? toUtcIso(body.startTime) : undefined,
      endTime: body.endTime ? toUtcIso(body.endTime) : undefined,
    },
    members: cleanMembers
  };

  console.log("=== FINAL UPDATE PAYLOAD ===");
  console.log(JSON.stringify(payload, null, 2));

  return apiClient.put(`/groups/${groupId}/schedules/${scheduleId}`, payload);
}

// DELETE /groups/:groupId/schedules/:scheduleId -> 적용 안함 아직
export async function deleteGroupSchedule(groupId: number, scheduleId: number) {
  return apiClient.delete(`/groups/${groupId}/schedules/${scheduleId}`);
}

// GET /groups/:groupId/schedules/:scheduleId/members -> 적용 안함 아직 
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
    userId: Number(it.userId),
    nickname: it.nickname,
    profileImage: it.profileImage ?? it.profile_image ?? null,
  }));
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
