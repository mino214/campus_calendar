import express, { Request, Response } from 'express';
import cors from 'cors';
// import { testConnection } from './config/db';

import mainApiRouter from './api/mainApiRouter'

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());

app.use(express.json());

app.use('/api', mainApiRouter);

app.get('/', (req: Request, res: Response) => {
  res.send('Hello, Minimal TypeScript Express Server!');
});

// // 서버를 시작하는 함수
// const startServer = async () => {
//   await testConnection(); // DB 연결 테스트 먼저 실행

//   app.listen(port, () => {
//     console.log(`🚀 Server is running at http://localhost:${port}`);
//   });
// };

// startServer(); // 서버 시작 함수 호출

app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});