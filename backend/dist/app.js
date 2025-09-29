"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
// import { testConnection } from './config/db';
const mainApiRouter_1 = __importDefault(require("./api/mainApiRouter"));
const app = (0, express_1.default)();
const port = process.env.PORT || 3000;
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.use('/api', mainApiRouter_1.default);
app.get('/', (req, res) => {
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
