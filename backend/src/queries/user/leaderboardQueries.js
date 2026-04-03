import db, { query } from "../../utils/db.js";

/*
TOTAL STUDENTS
*/
export const getTotalStudents = async ({ batch, deptId } = {}) => {
  let sql = `
    SELECT COUNT(*) AS total
    FROM student_profiles sp
    JOIN users u ON sp.user_id = u.user_id
    WHERE u.role = 'student'
      AND u.is_blacklisted = 0
  `;
  const params = [];

  if (batch) {
    sql += ` AND sp.batch_year = ?`;
    params.push(batch);
  }
  if (deptId) {
    sql += ` AND sp.dept_id = ?`;
    params.push(deptId);
  }

  const rows = await query(sql, params);
  return rows[0].total;
};

/*
LEADERBOARD STUDENTS (PAGINATION)
*/
export const getLeaderboardStudents = async (options = {}) => {
  let { limit = 10, offset = 0, batch, deptId } = options;

  limit = parseInt(limit);
  offset = parseInt(offset);

  if (isNaN(limit) || limit <= 0) limit = 10;
  if (isNaN(offset) || offset < 0) offset = 0;

  let sql = `
    SELECT
      u.user_id,
      u.full_name,
      sp.reg_no,
      sp.batch_year,
      sp.dept_id,
      sp.total_score,
      sp.programs_solved,

      RANK() OVER (
        ORDER BY
        sp.total_score DESC,
        sp.programs_solved DESC,
        sp.user_id ASC
      ) AS global_rank,
      d.dept_name
    FROM student_profiles sp
    JOIN users u ON sp.user_id = u.user_id
    JOIN depts d ON sp.dept_id = d.dept_id
    WHERE u.role = 'student'
      AND u.is_blacklisted = 0
  `;
  const params = [];

  if (batch) {
    sql += ` AND sp.batch_year = ?`;
    params.push(batch);
  }
  if (deptId) {
    sql += ` AND sp.dept_id = ?`;
    params.push(deptId);
  }

  sql += `
    ORDER BY
    sp.total_score DESC,
    sp.programs_solved DESC,
    sp.user_id ASC
    LIMIT ${limit} OFFSET ${offset}
  `;

  const rows = await query(sql, params);
  return rows;
};

/*
TOP STUDENTS (GLOBAL)
*/
export const getTopStudents = async (limit = 10) => {
  limit = parseInt(limit);
  if (isNaN(limit) || limit <= 0) limit = 10;

  const sql = `
    SELECT
      u.user_id,
      u.full_name,
      sp.total_score,
      sp.programs_solved,
      RANK() OVER (
      ORDER BY
      sp.total_score DESC,
      sp.programs_solved DESC,
      sp.user_id ASC
     ) AS global_rank
    FROM student_profiles sp
    JOIN users u ON sp.user_id = u.user_id
    WHERE u.role = 'student'
      AND u.is_blacklisted = 0
    ORDER BY
      sp.total_score DESC,
      sp.programs_solved DESC,
      sp.user_id ASC
    LIMIT ${limit}
  `;

  const rows = await query(sql);
  return rows;
};

/*
GET AVAILABLE BATCHES
*/
export const getAvailableBatches = async () => {
  const rows = await query(
    `SELECT DISTINCT batch_year FROM student_profiles ORDER BY batch_year DESC`
  );
  return rows.map(r => r.batch_year);
};