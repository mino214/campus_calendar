import apiClient from '../components/apiClient'; // 로컬 서버용 axios 인스턴스

import type {
    CreateAppointmentDto,
    AppointmentCandidateResponse,
    ConfirmAppointmentResult,
    ConfirmAppointmentDto,
    AppointmentDetail,
    VoteCandidateDto,
    VoteCountResponse,
    VoteResult,
    MyVoteResponse,
} from './types';

// POST /groups/:groupId/appointments --> 약속 생성 
// src/api/AppointmentApi.ts

/*
export const createAppointment = async (
  groupId: number,
  userId: number,
  appointment: any,
  members: number[],
  //prompt: string
) => {
  return apiClient.post(`/groups/${groupId}/appointments`, {
    userId,
    appointment,
    members,
    //prompt
  });
};*/

export const createAppointment = async (
  groupId: number,
  // userId: number,
  appointment: any,
  members: number[],
) => {
  const res = await apiClient.post(`/groups/${groupId}/appointments`, {
    // userId,
    appointment,
    members,
  });

  return res.data; 
};

// GET /groups/:groupId/appointments/:appointmentId -- 약속 조회 
export async function fetchAppointmentDetail(
    groupId: number,
    appointmentId: number
): Promise<AppointmentDetail> {
    const res = await apiClient.get(
        `/groups/${groupId}/appointments/${appointmentId}`
    );
    return res.data;
}

// DELETE /groups/:groupId/appointments/:appointmentId -> 약속 삭제 
export async function deleteAppointment(
    groupId: number,
    appointmentId: number
) {
    await apiClient.delete(`/groups/${groupId}/appointments/${appointmentId}`);
}

// GET /groups/:groupId/appointments/:appointmentId/vote/me -> 내 투표 조회 
export async function fetchMyVote(
    groupId: number,
    appointmentId: number
): Promise<MyVoteResponse> {
    const res = await apiClient.get(
        `/groups/${groupId}/appointments/${appointmentId}/vote/me`
    );
    return res.data;
}

// POST /groups/:groupId/appointments/:appointmentId/vote --> 투표 
export async function voteCandidate(
    groupId: number,
    appointmentId: number,
    dto: VoteCandidateDto
): Promise<VoteResult> {
    const res = await apiClient.post(
        `/groups/${groupId}/appointments/${appointmentId}/vote`,
        dto
    );
    return res.data;
}


// GET /groups/:groupId/appointments/:appointmentId/vote/count --> 후보별 득표율 조회
export async function fetchVoteCount(
    groupId: number,
    appointmentId: number
): Promise<VoteCountResponse> {
    const res = await apiClient.get(
        `/groups/${groupId}/appointments/${appointmentId}/vote/count`
    );

    return res.data;
}

// POST /groups/:groupId/appointments/:appointmentId/confirm -> 약속을 그룹 일정으로 변환 
/*
export async function confirmAppointment(
    groupId: number,
    appointmentId: number,
    dto: ConfirmAppointmentDto
): Promise<ConfirmAppointmentResult> {
    const res = await apiClient.post(
        `/groups/${groupId}/appointments/${appointmentId}/confirm`,
        dto
    );
    return res.data;
}
*/

export async function confirmAppointment(
  groupId: number,
  appointmentId: number,
  dto: { candidateId: number }
): Promise<ConfirmAppointmentResult> {
  const res = await apiClient.post(
    `/groups/${groupId}/appointments/${appointmentId}/confirm`,
    dto
  );

  return {
    success: res.data.success,
    scheduleId: res.data.scheduleId ? Number(res.data.scheduleId) : undefined,
  };
}