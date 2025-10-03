import { Router } from 'express';

import * as scheduleController from '../controller/schedule';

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

export {router as groupsRouter};
