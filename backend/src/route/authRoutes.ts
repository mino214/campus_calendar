import { Router, Request, Response } from 'express';
import { OAuth2Client } from 'google-auth-library';
import jwt from 'jsonwebtoken';
import { pool } from '../config/db';

import { validateGoogleToken, checkLoginFirst } from '../controller/authController';
import validateToken from '../core/middleware/validateToken';

const router = Router();


router.post('/google/callback', validateGoogleToken);

router.get('/check', validateToken, checkLoginFirst);

export { router as authRouter };