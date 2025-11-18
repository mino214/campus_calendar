import { pool } from "../../../config/db";

/**
 * 특정 그룹의 특정 약속에 대한 후보별 투표 수를 조회합니다.
 * @param groupId - 그룹 ID
 * @param appointmentId - 약속 ID
 * @returns {Promise<Array<{ candidateId: number; voteCount: number }>>} 후보 ID와 해당 후보에 대한 투표 수 배열
 */

export const getAppointmentVoteCounts = async (
  groupId: number,
  appointmentId: number
): Promise<Array<{ candidateId: number; voteCount: number }>> => {
  const query = `
    SELECT 
      ac.id AS "candidateId",
      COUNT(av.id) AS "voteCount"
    FROM 
      appointment_candidates ac
    LEFT JOIN 
      appointment_votes av ON ac.id = av.candidate_id
    WHERE 
      ac.appointment_id = $1
    GROUP BY 
      ac.id;
  `;

  const values = [appointmentId];

  try {
    const { rows } = await pool.query(query, values);

    // voteCount는 문자열로 반환되므로 숫자로 변환
    return rows.map(row => ({
      candidateId: row.candidateId,
      voteCount: parseInt(row.voteCount, 10)
    }));
  } catch (error) {
    console.error('Error fetching appointment vote counts:', error);
    throw new Error('데이터베이스에서 약속 후보별 투표 수를 조회하는 중 오류가 발생했습니다.');
  }
};