import { Router } from 'express';

import * as scheduleController from '../controller/schedule';
import * as groupController from '../controller/group';
import validateToken from '../core/middleware/validateToken';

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

export {router as groupsRouter};
