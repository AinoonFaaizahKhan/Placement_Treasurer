import pool from "../../utils/db.js";

export const getAvailableMockTestsQuery = async () => {
  const [rows] = await pool.execute(
    `SELECT mt.*, COUNT(mtp.prog_id) AS total_questions 
     FROM mock_tests mt
     LEFT JOIN mock_test_programs mtp ON mt.test_id = mtp.test_id
     GROUP BY mt.test_id
     ORDER BY mt.created_at DESC`
  );
  return rows;
};

export const getMockTestDetailsQuery = async (test_id) => {
  const [rows] = await pool.execute(
    `SELECT * FROM mock_tests WHERE test_id = ?`,
    [test_id]
  );
  return rows[0];
};

export const getMockTestProgramsQuery = async (test_id) => {
  const [rows] = await pool.execute(
    `SELECT p.prog_id, p.title, p.description, p.difficulty, p.supported_languages, 
            p.time_limit_ms, p.memory_limit_mb, p.constraints_text
     FROM mock_test_programs mtp
     JOIN programs p ON mtp.prog_id = p.prog_id
     WHERE mtp.test_id = ?`,
    [test_id]
  );
  return rows;
};

export const checkExistingSubmissionQuery = async (test_id, user_id) => {
  const [rows] = await pool.execute(
    `SELECT * FROM mock_test_submissions 
     WHERE test_id = ? AND user_id = ?`,
    [test_id, user_id]
  );
  return rows[0];
};

export const startMockTestSubmissionQuery = async (test_id, user_id) => {
  const [result] = await pool.execute(
    `INSERT INTO mock_test_submissions (test_id, user_id) VALUES (?, ?)`,
    [test_id, user_id]
  );
  return result;
};

export const getSubmissionsAnswersQuery = async (test_submission_id) => {
  const [rows] = await pool.execute(
    `SELECT * FROM mock_test_answers WHERE test_submission_id = ?`,
    [test_submission_id]
  );
  return rows;
};

export const getSpecificAnswerQuery = async (test_submission_id, prog_id) => {
  const [rows] = await pool.execute(
    `SELECT * FROM mock_test_answers 
     WHERE test_submission_id = ? AND prog_id = ?`,
    [test_submission_id, prog_id]
  );
  return rows[0];
};

export const insertOrUpdateAnswerQuery = async (
  test_submission_id, prog_id, code, language, status, score, attempts_used
) => {
  const [existing] = await pool.execute(
    `SELECT answer_id FROM mock_test_answers WHERE test_submission_id = ? AND prog_id = ?`,
    [test_submission_id, prog_id]
  );

  if (existing.length > 0) {
    await pool.execute(
      `UPDATE mock_test_answers 
       SET code = ?, language = ?, status = ?, score = ?, attempts_used = ?
       WHERE answer_id = ?`,
      [code, language, status, score, attempts_used, existing[0].answer_id]
    );
  } else {
    await pool.execute(
      `INSERT INTO mock_test_answers 
       (test_submission_id, prog_id, code, language, status, score, attempts_used) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [test_submission_id, prog_id, code, language, status, score, attempts_used]
    );
  }
};

export const finishMockTestSubmissionQuery = async (test_submission_id, total_score) => {
  await pool.execute(
    `UPDATE mock_test_submissions 
     SET total_score = ?, completed_at = CURRENT_TIMESTAMP 
     WHERE test_submission_id = ?`,
    [total_score, test_submission_id]
  );
};

// Get all test statuses for a specific user
export const getUserTestStatusesQuery = async (user_id) => {
  const [rows] = await pool.execute(
    `SELECT mts.test_id, mts.test_submission_id, mts.total_score, 
            mts.started_at, mts.completed_at,
            (SELECT COUNT(*) FROM mock_test_answers mta WHERE mta.test_submission_id = mts.test_submission_id) as questions_answered
     FROM mock_test_submissions mts
     WHERE mts.user_id = ?`,
    [user_id]
  );
  return rows;
};

// Get total number of questions (programs) in a mock test
export const getTotalQuestionsForTestQuery = async (test_id) => {
  const [rows] = await pool.execute(
    `SELECT COUNT(*) as total FROM mock_test_programs WHERE test_id = ?`,
    [test_id]
  );
  return rows[0].total;
};

// Get public test cases for all programs in a mock test
export const getPublicTestCasesForMockTestQuery = async (test_id) => {
  const [rows] = await pool.execute(
    `SELECT ptc.test_case_id, ptc.prog_id, ptc.input_data, ptc.expected_output, ptc.display_order
     FROM public_test_cases ptc
     INNER JOIN mock_test_programs mtp ON ptc.prog_id = mtp.prog_id
     WHERE mtp.test_id = ?
     ORDER BY ptc.prog_id ASC, ptc.display_order ASC`,
    [test_id]
  );
  return rows;
};
