import { Router } from 'express';

import validateToken from '../core/middleware/validateToken';

import * as scheduleController from '../controller/schedule';
import * as groupController from '../controller/group';
import * as appointmentController from '../controller/appointment';

// /groups 라우터
const router = Router();

// GET /groups/:groupId/schedules/:startTime
router.get(
  '/:groupId/schedules/:startTime',
  scheduleController.getGroupSchedules 
);

// GET /groups/:groupId/schedules/:scheduleId/members 
router.get(
  '/:groupId/schedules/:scheduleId/members',
  scheduleController.getScheduleParticipants
);

// POST /groups/:groupId/schedules
router.post(
  '/:groupId/schedules',
  scheduleController.createGroupSchedule
);

// PUT /groups/:groupId/schedules/:scheduleId 
router.put(
  '/:groupId/schedules/:scheduleId',
  scheduleController.updateGroupSchedule
);

// DELETE /groups/:groupId/schedules/:scheduleId
router.delete(
  '/:groupId/schedules/:scheduleId',
  scheduleController.deleteGroupSchedule
);

// POST /groups
router.post(
  '/',
  validateToken,
  groupController.createGroup
);

// PUT /groups/:groupId
router.put(
  '/:groupId',
  validateToken,
  groupController.updateGroup
);

// GET /groups/:groupId/members
router.get(
  '/:groupId/members',
  validateToken,
  groupController.getGroupMembers
);

// POST /groups/:groupId/members 
router.post(
  '/:groupId/members',
  validateToken,
  groupController.addGroupMembers   // ← 복수형 함수로 바꿈
);

// DELETE /groups/:groupId/members/me
router.delete(
  '/:groupId/members/me',
  validateToken,
  groupController.removeSelfFromGroup
);

// GET /groups/:groupId/comments
router.get(
  '/:groupId/comments',
  validateToken,
  groupController.getGroupComments
);

// POST /groups/:groupId/comments
router.post(
  '/:groupId/comments',
  validateToken,
  groupController.addGroupComment
);

// PUT /groups/:groupId/comments/:commentId
router.put(
  '/:groupId/comments/:commentId',
  validateToken,
  groupController.updateGroupComment
);

// DELETE /groups/:groupId/comments/:commentId
router.delete(
  '/:groupId/comments/:commentId',
  validateToken,
  groupController.deleteGroupComment
);

// GET /groups/:groupId/appointments/:appointmentId/vote/me
router.get(
  '/:groupId/appointments/:appointmentId/vote/me',
  validateToken,
  appointmentController.getMyVoteForAppointment
);

// POST /groups/:groupId/appointments/:appointmentId/vote
router.post(
  '/:groupId/appointments/:appointmentId/vote',
  validateToken,
  appointmentController.voteForAppointmentCandidate
);

// GET /groups/:groupId/appointments/:appointmentId/vote/count
router.get(
  '/:groupId/appointments/:appointmentId/vote/count',
  validateToken,
  appointmentController.getAppointmentVoteCounts
);

// GET /groups/:groupId/alarms
router.get(
  '/:groupId/alarms',
  validateToken,
  groupController.getGroupAlarms
);

// GET /groups/:groupId/notice
router.get(
  '/:groupId/notice',
  validateToken,
  groupController.getGroupNotice
);

// POST /groups/:groupId/notice
router.post(
  '/:groupId/notice',
  validateToken,
  groupController.updateGroupNotice
);

// ㅡㅡ 약속 ㅡㅡ
// POST /groups/:groupId/appointments
router.post(
  '/:groupId/appointments',
  validateToken,
  appointmentController.createAppointment
);

// 약속 상세 및 후보 조회 라우터
router.get(
  '/groups/:groupId/appointments/:appointmentId', 
  validateToken,
  appointmentController.getAppointmentDetails);

// 약속 삭제 라우터
router.delete(
  '/groups/:groupId/appointments/:appointmentId', 
  validateToken, 
  appointmentController.deleteAppointment
);

//  약속 확정 및 그룹 일정으로 변환
router.post(
  '/groups/:groupId/appointments/:appointmentId/confirm',
  validateToken,
  appointmentController.confirmAppointment
);

export {router as groupsRouter};
