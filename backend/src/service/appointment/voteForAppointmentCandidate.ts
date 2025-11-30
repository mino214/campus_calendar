
import { pool } from "../../config/db";

/**
 * 특정 그룹의 특정 약속 후보에 대해 사용자가 투표합니다.
 * @param userId - 사용자 ID
 * @param groupId - 그룹 ID
 * @param appointmentId - 약속 ID
 * @param candidateId - 후보 ID
 * @returns {Promise<void>}
 */

/*
export const voteForAppointmentCandidate = async (
    userId: number,
    groupId: number,
    appointmentId: number,
    candidateId: number
): Promise<void> => {
    // 기존의 투표 데이터 조회 쿼리
    const selectQuery = `
        SELECT candidate_id
        FROM appointment_votes
        WHERE user_id = $1 AND appointment_id = $2
    `;

    // 새로운 투표 데이터 삽입 쿼리
    const insertQuery = `
        INSERT INTO appointment_votes (appointment_id, candidate_id, user_id)
        VALUES ($1, $2, $3)
    `;

    // 기존 투표 데이터 업데이트 쿼리
    const updateQuery = `
        UPDATE appointment_votes
        SET candidate_id = $1, voted_at = NOW()
        WHERE user_id = $2 AND appointment_id = $3
    `;

    try {
        const result = await pool.query(selectQuery, [userId, appointmentId]);

        if (result.rowCount === 0) {
            // 기존 투표 데이터가 없으면 새로 삽입
            await pool.query(insertQuery, [appointmentId, candidateId, userId]);
        } else {
            const existingCandidateId = result.rows[0].candidate_id;

            if (existingCandidateId !== candidateId) {
                // 기존 투표 데이터가 있고, 후보가 다르면 업데이트
                await pool.query(updateQuery, [candidateId, userId, appointmentId]);
            }
            // 후보가 같으면 아무 작업도 하지 않음
        }
    } catch (error) {
        console.error('Error voting for appointment candidate:', error);
        throw new Error('데이터베이스에서 약속 후보에 투표하는 중 오류가 발생했습니다.');
    }
}; 
*/

/**
 * 특정 그룹의 특정 약속 후보에 대해 사용자가 투표합니다.
 */
export const voteForAppointmentCandidate = async (
    userId: number,
    groupId: number,
    appointmentId: number,
    candidateId: number
): Promise<void> => {

    const selectQuery = `
        SELECT candidate_id
        FROM appointment_votes
        WHERE user_id = $1 AND appointment_id = $2
    `;

    const insertQuery = `
        INSERT INTO appointment_votes (appointment_id, candidate_id, user_id)
        VALUES ($1, $2, $3)
    `;

    const updateQuery = `
        UPDATE appointment_votes
        SET candidate_id = $1, voted_at = NOW()
        WHERE user_id = $2 AND appointment_id = $3
    `;

    try {
        const result = await pool.query(selectQuery, [userId, appointmentId]);

        if (result.rowCount === 0) {
            // 신규 투표
            await pool.query(insertQuery, [appointmentId, candidateId, userId]);
        } else {

            // bigint 문자열 → number 변환
            const existingCandidateId = Number(result.rows[0].candidate_id);

            if (existingCandidateId !== Number(candidateId)) {
                // 후보가 다를 때만 업데이트
                await pool.query(updateQuery, [
                    Number(candidateId),
                    userId,
                    appointmentId
                ]);
            }
        }

    } catch (error) {
        console.error('Error voting for appointment candidate:', error);
        throw new Error('데이터베이스에서 약속 후보에 투표하는 중 오류 발생');
    }
};