import { Router } from 'express';
import { testRouter } from './testRoutes';
import { usersMeRouter } from './usersMeRoutes';
import { usersRouter } from './usersRoutes';

// 구조는

const router = Router();

// 얘는 이제 클라이언트에서 ~~~./test/ 이후의 경로에 대한 요청은 다 얘가 받아먹음
router.use('/test', testRouter);

router.use('/users', usersRouter);

export default router;