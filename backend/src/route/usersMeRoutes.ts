import { Router } from 'express';

import * as scheduleController from '../controller/schedule';
import * as userController from '../controller/user';
import validateToken from '../core/middleware/validateToken';

// /users/me 라우터
const router = Router();

// GET  /users/me/schedules/:startTime/day
router.get(
    "/schedules/:startTime/day", 
    validateToken, 
    scheduleController.getDaySchedules
  );

// GET  /users/me/schedules/:startTime/weeks 
router.get(
  '/schedules/:startTime/weeks', 
  validateToken,
  scheduleController.getWeekSchedules
);

// POST /users/me/schedules
router.post(
  '/schedules',
  validateToken, 
  scheduleController.createSchedule      
);

// PUT /users/me/schedules/:scheduleId 
router.put(
  '/schedules/:scheduleId',
  validateToken,
  scheduleController.updateSchedule
);

// DELETE /users/me/schedules/:scheduleId 
router.delete(
  '/schedules/:scheduleId',
  validateToken,
  scheduleController.deleteSchedule
);

// GET /users/me
router.get('/', 
  validateToken,
  userController.getUserProfile
);

export { router as usersMeRouter };