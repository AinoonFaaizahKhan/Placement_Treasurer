import pool from "../../utils/db.js";

export const createMockTestQuery = async (title, description, duration_minutes, max_attempts_per_question, created_by) => {
  const [result] = await pool.execute(
    `INSERT INTO mock_tests (title, description, duration_minutes, max_attempts_per_question, created_by)
     VALUES (?, ?, ?, ?, ?)`,
    [title, description, duration_minutes, max_attempts_per_question, created_by]
  );
  return result;
};

export const linkProgramsToMockTestQuery = async (test_id, prog_ids) => {
  if (!prog_ids || prog_ids.length === 0) return;
  
  const placeholders = prog_ids.map(() => '(?, ?)').join(', ');
  const values = [];
  prog_ids.forEach(prog_id => {
    values.push(test_id, prog_id);
  });

  const sql = `INSERT INTO mock_test_programs (test_id, prog_id) VALUES ${placeholders}`;
  await pool.execute(sql, values);
};

export const getAllMockTestsAdminQuery = async () => {
  const [rows] = await pool.execute(
    `SELECT mt.*, 
            COUNT(DISTINCT mtp.prog_id) AS total_questions,
            COUNT(DISTINCT mts.test_submission_id) AS total_attempts,
            COUNT(DISTINCT CASE WHEN mts.completed_at IS NOT NULL THEN mts.test_submission_id END) AS total_completed
     FROM mock_tests mt
     LEFT JOIN mock_test_programs mtp ON mt.test_id = mtp.test_id
     LEFT JOIN mock_test_submissions mts ON mt.test_id = mts.test_id
     GROUP BY mt.test_id
     ORDER BY mt.created_at DESC`
  );
  return rows;
};

export const getMockTestByIdQuery = async (test_id) => {
  const [rows] = await pool.execute(
    `SELECT * FROM mock_tests WHERE test_id = ?`,
    [test_id]
  );
  return rows[0];
};

export const getQuestionsForMockTestQuery = async (test_id) => {
  const [rows] = await pool.execute(
    `SELECT p.prog_id, p.title, p.difficulty 
     FROM mock_test_programs mtp
     JOIN programs p ON mtp.prog_id = p.prog_id
     WHERE mtp.test_id = ?`,
    [test_id]
  );
  return rows;
};

export const getMockTestSubmissionsQuery = async (test_id) => {
  const [rows] = await pool.execute(
    `SELECT mts.test_submission_id, mts.total_score, mts.started_at, mts.completed_at, 
            u.full_name, u.email,
            (SELECT COUNT(*) FROM mock_test_answers mta WHERE mta.test_submission_id = mts.test_submission_id) as questions_attempted
     FROM mock_test_submissions mts
     JOIN users u ON mts.user_id = u.user_id
     WHERE mts.test_id = ?
     ORDER BY mts.total_score DESC, mts.completed_at ASC`,
    [test_id]
  );
  return rows;
};

export const deleteMockTestQuery = async (test_id) => {
  // ON DELETE CASCADE on foreign keys handles cleanup of 
  // mock_test_programs, mock_test_submissions, and mock_test_answers
  const [result] = await pool.execute('DELETE FROM mock_tests WHERE test_id = ?', [test_id]);
  return result;
};
