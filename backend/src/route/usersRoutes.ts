import { Router } from 'express';
import { usersMeRouter } from './usersMeRoutes';

import * as scheduleController from '../controller/schedule';
import * as userController from '../controller/user';
import validateToken from '../core/middleware/validateToken';


// /users 라우터
const router = Router();

// GET /users/me/alarms
router.get(
  '/me/alarms',
  validateToken,
  userController.getUserAlarms
);

// /users/me 
router.use("/me", usersMeRouter);

// GET /users/:userId/schedules/:startTime
router.get(
  '/:userId/schedules/:startTime',
  scheduleController.getFriendSchedules
);

// GET /users/search?userName=
router.get(
  '/search',
  validateToken,
  userController.searchUsersByName
);



// DELETE /users/me/alarms/:alarmId


export {router as usersRouter};