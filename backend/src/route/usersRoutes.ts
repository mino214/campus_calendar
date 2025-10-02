import { Router } from 'express';
import { usersMeRouter } from './usersMeRoutes';

// /users 라우터
const router = Router();

// /users/me 
router.use("/me", usersMeRouter);


export {router as usersRouter};