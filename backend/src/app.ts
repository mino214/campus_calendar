import express, { Request, Response } from 'express';
import cors from 'cors';
import { pool, testConnection } from './config/db';

import mainApiRouter from './routes/mainApiRouter'

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req: Request, res: Response) => {
  res.send('Hello, Minimal TypeScript Express Server!');
});

// db 상태 체크
app.get('/health/db', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW()');
    res.json({ 
      status: 'connected',
      timestamp: result.rows[0].now
    });
  } catch (error) {
    res.status(500).json({ 
      status: 'error',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// ./ 이후 경로는 전부 mainApiRouter에서 처리 (위에 있는 것들이 먼저 실행되고 난후 이게 적용됨)
app.use('/', mainApiRouter);

// 서버를 시작하는 함수
const startServer = async () => {
  await testConnection(); // DB 연결 테스트 먼저 실행

  app.listen(port, () => {
    console.log(`🚀 Server is running at http://localhost:${port}`);
  });
};

startServer(); // 서버 시작 함수 호출
