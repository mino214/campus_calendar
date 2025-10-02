import { Router } from 'express';
import { getDaySchedules, getWeekSchedules } from '../controller/schedule/getSchedules';
import validateToken from '../core/middleware/validateToken';

// /users/me 라우터
const router = Router();

// GET : /users/me/schedules/:startTime/day
router.get("/schedules/:startTime/day", validateToken, getDaySchedules);

// GET : /users/me/schedules/:startTime/weeks (새로 추가)
router.get('/schedules/:startTime/weeks', validateToken, getWeekSchedules);

export { router as usersMeRouter };