import { pool } from "../config/db";

// 실제 데이터처리 부분 (db접근도 service 계층에서 하려고함 repository까지 추가하면 너무 복잡해질거같아서 이견있으면 말 ㄱㄱ)
export const getAllSchedules = async () => {
  const result = await pool.query("SELECT * FROM schedules");
  return result.rows;
};