import { Router, Request, Response } from 'express';
import { OAuth2Client } from 'google-auth-library';
import jwt from 'jsonwebtoken';
import { pool } from '../config/db';

const router = Router();

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// 1. 구글 로그인 페이지로 리디렉션
router.get('/google', (req: Request, res: Response) => {
  const url = client.generateAuthUrl({
    access_type: 'offline',
    scope: [
      'https://www.googleapis.com/auth/userinfo.profile',
      'https://www.googleapis.com/auth/userinfo.email',
    ],
    redirect_uri: process.env.GOOGLE_REDIRECT_URI,
  });
  res.redirect(url);
});

// 2. 구글 콜백 처리
router.get('/google/callback', async (req: Request, res: Response) => {
  const { code } = req.query;

  try {
    // 3. 인가 코드로 토큰 얻기
    const { tokens } = await client.getToken(code as string);
    client.setCredentials(tokens);

    // 4. ID 토큰으로 사용자 정보 얻기
    const ticket = await client.verifyIdToken({
        idToken: tokens.id_token!,
        audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();

    if (!payload) {
      throw new Error('Failed to get user payload');
    }
    
    const { sub: google_id, email, name } = payload;

    // 5. 사용자 정보로 DB 조회
    let userResult = await pool.query('SELECT * FROM users WHERE google_id = $1', [google_id]);

    // 6. 신규 사용자인 경우 DB에 저장 (회원가입)
    if (userResult.rows.length === 0) {
      userResult = await pool.query(
        'INSERT INTO users (google_id, email, nickname) VALUES ($1, $2, $3) RETURNING *',
        [google_id, email, name]
      );
    }
    
    const user = userResult.rows[0];

    // 7. JWT 생성
    const ourToken = jwt.sign(
      { userId: user.id }, 
      process.env.JWT_SECRET!, 
      { expiresIn: '1h' }
    );

    // 8. 클라이언트에 토큰 전달 (쿠키, 응답 본문 등)
    // 예시: 쿼리 파라미터로 프론트엔드에 전달
    res.redirect(`http://localhost:3000?token=${ourToken}`);

  } catch (error) {
    console.error(error);
    res.status(500).send('Authentication failed');
  }
});

export { router as authRouter };