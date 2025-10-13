import { Router } from 'express';
import { usersMeRouter } from './usersMeRoutes';

import * as scheduleController from '../controller/schedule';

// /users 라우터
const router = Router();

// /users/me 
router.use("/me", usersMeRouter);

// GET /users/:userId/schedules/:startTime
router.get(
  '/:userId/schedules/:startTime',
  scheduleController.getFriendSchedules
);


export {router as usersRouter};