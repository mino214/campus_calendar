import express, { Request, Response } from 'express';
import cors from 'cors';
import { pool, testConnection } from './config/db';

import mainApiRouter from './api/mainApiRouter'

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api', mainApiRouter);

app.get('/', (req: Request, res: Response) => {
  res.send('Hello, Minimal TypeScript Express Server!');
});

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

app.get('/users', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM users ORDER BY created_at DESC');
    res.json({
      success: true,
      count: result.rowCount,
      data: result.rows
    });
  } catch (error) {
    console.error('GET /users error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to fetch users'
    });
  }
});

app.get('/users/:id', async (req, res) => {
  const { id } = req.params;
  
  try {
    const result = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }
    
    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    console.error('GET /users/:id error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to fetch user'
    });
  }
});

// 서버를 시작하는 함수
const startServer = async () => {
  await testConnection(); // DB 연결 테스트 먼저 실행

  app.listen(port, () => {
    console.log(`🚀 Server is running at http://localhost:${port}`);
  });
};

startServer(); // 서버 시작 함수 호출