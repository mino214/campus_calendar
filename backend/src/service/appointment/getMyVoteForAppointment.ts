import { pool } from "../../config/db";

/**
 * 특정 그룹의 특정 약속에 대해 사용자가 투표한 후보 ID를 조회합니다.
 * @param userId 
 * @param groupId 
 * @param appointmentId 
 * @returns {Promise<number | null>} 투표한 후보 ID 또는 null
 */

export const getMyVoteForAppointment = async (
  userId: number,
  groupId: number,
  appointmentId: number
): Promise<number | null> => {
  const query = `
    SELECT av.candidate_id AS "candidateId"
    FROM appointment_votes av
    JOIN appointments a ON av.appointment_id = a.id
    WHERE av.user_id = $1 AND a.group_id = $2 AND a.id = $3
  `;

  const values = [userId, groupId, appointmentId];

  try {
    const { rows } = await pool.query(query, values);

    if (rows.length === 0) {
      return null; // 투표하지 않은 경우
    }

    return Number(rows[0].candidateId); // 투표한 후보 ID 반환
  } catch (error) {
    console.error('Error fetching user vote for appointment:', error);
    throw new Error('데이터베이스에서 사용자의 약속 투표 후보를 조회하는 중 오류가 발생했습니다.');
  }
};