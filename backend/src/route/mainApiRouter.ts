import { Router } from 'express';

import { testRouter } from './testRoutes';
import { usersRouter } from './usersRoutes';
import { groupsRouter } from './groupsRoutes';
import { authRouter } from './authRoutes';
import { timetableRouter } from './timetableRoutes';

// 모든 라우터 연결해주는 메인 라우터
const router = Router();

// 얘는 이제 클라이언트에서 ~~~./test/ 이후의 경로에 대한 요청은 다 얘가 받아먹음
router.use('/test', testRouter);

// /users
router.use('/users', usersRouter);

// /groups
router.use('/groups', groupsRouter);

// /auth
router.use('/auth', authRouter);

// /analyzeTimetable
router.use('/analyzeTimetable', timetableRouter);

export default router;