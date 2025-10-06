import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

import { AuthenticatedRequest } from '../../type/requestTypes';

// access token 유효성 검증 미들웨어 
const validateToken = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  // 1. 요청 헤더에서 토큰 추출
  const authHeader = req.headers.authorization;

  // 2. 헤더 또는 토큰이 없는 경우 에러 처리
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      error: {
        code: 'TOKEN_NOT_FOUND',
        message: '인증 토큰이 필요합니다.',
      },
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    // 3. 토큰 유효성 검증
    //    환경 변수에서 JWT 시크릿 키를 가져옵니다. (매우 중요!)
    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
      throw new Error('JWT_SECRET is not defined in the environment variables.');
    }

    // token 발급시 userId를 string타입으로 만들었으면 유효하지 않은 토큰
    // (userId는 number타입이라 명시했기에)
    const decoded = jwt.verify(token, jwtSecret) as { userId: number };

    // 4. 검증 성공 시, req 객체에 userId 추가
    req.userId = decoded.userId;

    // 5. 다음 미들웨어 또는 라우터 핸들러로 제어권 넘김
    next();
  } catch (error) {
    // 6. 토큰 검증 실패 시 (만료, 위조 등) 에러 처리
    if (error instanceof jwt.TokenExpiredError) {
      return res.status(401).json({
        error: {
          code: 'TOKEN_EXPIRED',
          message: '토큰이 만료되었습니다.',
        },
      });
    }
    
    return res.status(401).json({
      error: {
        code: 'INVALID_TOKEN',
        message: '유효하지 않은 토큰입니다.',
      },
    });
  }
};

export default validateToken;