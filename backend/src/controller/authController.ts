import { Router, Request, Response } from 'express';
import { OAuth2Client } from 'google-auth-library';
import jwt from 'jsonwebtoken';
import { pool } from '../config/db';
import { AuthenticatedRequest } from '../type/requestTypes';


const client = new OAuth2Client(
  process.env.GOOGLE_CLIENT_ID,
  // process.env.GOOGLE_CLIENT_SECRET, 
  process.env.GOOGLE_REDIRECT_URI   
);

// POST /auth/google/callback
export const validateGoogleToken =  async (req: Request, res: Response) => {
  
  const { idToken } = req.body; // 1. 앱으로부터 인가 코드를 받음

  try {
    // 2. 인가 코드를 이용해 구글로부터 토큰(access, id)을 받음
    // const { tokens } = await client.getToken({
    //   code: code as string,
    //   redirect_uri: process.env.GOOGLE_REDIRECT_URI
    // });

    // console.log('google id token', idToken);

    // 3. ID 토큰을 검증하여 사용자 정보를 얻음
    const ticket = await client.verifyIdToken({
        // idToken: tokens.id_token!,
        idToken: idToken,
        audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();

    if (!payload) throw new Error('Failed to get user payload');
    const { sub: google_id, email, name } = payload;

    // 4. DB에서 사용자를 찾거나, 없으면 새로 생성
    let userResult = await pool.query('SELECT * FROM users WHERE google_id = $1', [google_id]);
    if (userResult.rows.length === 0) {
      userResult = await pool.query(
        'INSERT INTO users (google_id, email, nickname) VALUES ($1, $2, $3) RETURNING *',
        [google_id, email, name]
      );
    }
    const user = userResult.rows[0];

    // 5. 우리 서비스의 JWT를 생성
    const ourToken = jwt.sign({ userId: user.id }, process.env.JWT_SECRET!, { expiresIn: '1h' });

    // console.log('our token', ourToken);

    // 6. 생성된 JWT를 앱에 JSON 형태로 전달
    res.status(200).json({ token: ourToken });

  } catch (error) {
    console.error(error);
    res.status(500).send('Authentication failed');
  }
};

// GET /auth/check
export const checkLoginFirst = async (req: AuthenticatedRequest, res: Response) => {

  const userId = req.userId;

  if (!userId) {
    // 미들웨어에서 userId를 제대로 설정하지 않은 경우에 대한 방어 코드
    return res.status(401).json({ isValid: false, message: '인증 정보가 올바르지 않습니다.' });
  }

  try {
    // 3. DB에서 userId에 해당하는 유저의 닉네임을 조회
    const userResult = await pool.query(
      'SELECT nickname FROM users WHERE id = $1',
      [userId]
    );

    if (userResult.rows.length === 0) {
      // 토큰은 유효하지만 DB에 해당 유저가 없는 경우 (예: 탈퇴 처리)
      return res.status(404).json({ isValid: false, message: '사용자를 찾을 수 없습니다.' });
    }

    const user = userResult.rows[0];

    // 4. 유효성 결과와 닉네임을 함께 반환
    res.status(200).json({
      isValid: true,
      nickname: user.nickname // ✨ 닉네임 추가
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: '서버 내부 오류가 발생했습니다.' });
  }
};