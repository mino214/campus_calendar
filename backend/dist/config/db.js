"use strict";
// // src/config/db.ts
// import mysql from 'mysql2/promise';
// import dotenv from 'dotenv';
// dotenv.config(); // .env 파일의 환경 변수를 불러옵니다.
// // 커넥션 풀(Connection Pool) 생성
// const pool = mysql.createPool({
//   // DATABASE_URL 환경 변수가 있다면 URI를 사용하고, 없다면 개별 옵션을 사용합니다.
//   uri: process.env.DATABASE_URL,
//   // host: process.env.DB_HOST,
//   // user: process.env.DB_USER,
//   // password: process.env.DB_PASSWORD,
//   // database: process.env.DB_DATABASE,
//   // port: parseInt(process.env.DB_PORT || '3306', 10),
//   waitForConnections: true, // 사용 가능한 커넥션이 없을 때 대기
//   connectionLimit: 10,      // 풀에 유지할 최대 커넥션 수
//   queueLimit: 0,            // connectionLimit에 도달했을 때 큐에 대기할 요청 수 (0은 무제한)
// });
// // 서버 시작 시 DB 연결을 테스트하는 함수
// export const testConnection = async () => {
//   try {
//     const connection = await pool.getConnection();
//     console.log('✅ Database connected successfully!');
//     connection.release(); // 연결을 다시 풀로 반환
//   } catch (error) {
//     console.error('❌ Unable to connect to the database:', error);
//     // 연결 실패 시 프로세스 종료
//     process.exit(1);
//   }
// };
// // 다른 파일에서 커넥션 풀을 사용할 수 있도록 export
// export default pool;
