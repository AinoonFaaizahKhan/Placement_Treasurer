import { query } from "../../utils/db.js";

/*
LIST USERS WITH PROFILES
*/
export const getAllUsersQuery = async (options = {}) => {
  const { role = 'student', batch, dept, search } = options;
  let sql = "";
  const params = [];

  if (role === 'student') {
    sql = `
      SELECT u.user_id, u.full_name, u.email, u.role, sp.reg_no, sp.batch_year, d.dept_code, d.dept_id
      FROM users u
      JOIN student_profiles sp ON u.user_id = sp.user_id
      JOIN depts d ON sp.dept_id = d.dept_id
      WHERE u.role = 'student'
    `;
    if (batch && batch !== 'All') {
      sql += ` AND sp.batch_year = ?`;
      params.push(batch);
    }
    if (dept && dept !== 'All') {
      sql += ` AND d.dept_code = ?`;
      params.push(dept);
    }
  } else if (role === 'staff') {
    sql = `
      SELECT u.user_id, u.full_name, u.email, u.role, st.employee_code, st.designation, d.dept_code, d.dept_id
      FROM users u
      JOIN staff_profiles st ON u.user_id = st.user_id
      JOIN depts d ON st.dept_id = d.dept_id
      WHERE u.role = 'staff'
    `;
    if (dept && dept !== 'All') {
      sql += ` AND d.dept_code = ?`;
      params.push(dept);
    }
  } else if (role === 'dept_head') {
    sql = `
      SELECT u.user_id, u.full_name, u.email, u.role, d.dept_code, d.dept_id
      FROM users u
      JOIN dept_head_profiles dh ON u.user_id = dh.user_id
      JOIN depts d ON dh.dept_id = d.dept_id
      WHERE u.role = 'dept_head'
    `;
  } else if (role === 'admin') {
    sql = `
      SELECT u.user_id, u.full_name, u.email, u.role
      FROM users u
      WHERE u.role = 'admin'
    `;
  }

  if (search) {
    sql += ` AND (u.full_name LIKE ? OR u.email LIKE ?)`;
    params.push(`%${search}%`, `%${search}%`);
  }

  return await query(sql, params);
};

/*
GET DEPT ID BY CODE
*/
export const getDeptIdByCode = async (code) => {
  const rows = await query(`SELECT dept_id FROM depts WHERE dept_code = ?`, [code]);
  return rows[0]?.dept_id || null;
};

/*
CHECK IF EMAIL EXISTS
*/
export const getUserByEmail = async (email) => {
  const rows = await query(`SELECT user_id, role FROM users WHERE email = ?`, [email]);
  return rows[0] || null;
};

/*
USER CREATION HELPERS
*/
export const createUserQuery = async ({ full_name, email, password_hash, role }) => {
  const sql = `INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, ?)`;
  const result = await query(sql, [full_name, email, password_hash, role]);
  return result.insertId;
};

export const createStudentProfileQuery = async ({ user_id, dept_id, batch_year, reg_no }) => {
  const sql = `INSERT INTO student_profiles (user_id, dept_id, batch_year, reg_no) VALUES (?, ?, ?, ?)`;
  return await query(sql, [user_id, dept_id, batch_year, reg_no]);
};

export const createStaffProfileQuery = async ({ user_id, dept_id, employee_code, designation }) => {
  const sql = `INSERT INTO staff_profiles (user_id, dept_id, employee_code, designation) VALUES (?, ?, ?, ?)`;
  return await query(sql, [user_id, dept_id, employee_code, designation]);
};

export const createAdminProfileQuery = async (user_id) => {
  const sql = `INSERT INTO admin_profiles (user_id) VALUES (?)`;
  return await query(sql, [user_id]);
};

/*
UPDATE QUERIES
*/
export const updateUserBaseQuery = async (user_id, { full_name, email }) => {
  const sql = `UPDATE users SET full_name = ?, email = ? WHERE user_id = ?`;
  return await query(sql, [full_name, email, user_id]);
};

export const updateStudentProfileQuery = async (user_id, { reg_no, batch_year, dept_id }) => {
  const sql = `UPDATE student_profiles SET reg_no = ?, batch_year = ?, dept_id = ? WHERE user_id = ?`;
  return await query(sql, [reg_no, batch_year, dept_id, user_id]);
};

export const updateStaffProfileQuery = async (user_id, { employee_code, designation, dept_id }) => {
  const sql = `UPDATE staff_profiles SET employee_code = ?, designation = ?, dept_id = ? WHERE user_id = ?`;
  return await query(sql, [employee_code, designation, dept_id, user_id]);
};

/*
DELETION QUERIES
*/
export const deleteUserById = async (user_id) => {
  return await query(`DELETE FROM users WHERE user_id = ?`, [user_id]);
};

export const deleteStudentsByBatchAndDept = async (batch, dept_id) => {
  return await query(`
    DELETE u FROM users u
    JOIN student_profiles sp ON u.user_id = sp.user_id
    WHERE sp.batch_year = ? AND sp.dept_id = ? AND u.role = 'student'
  `, [batch, dept_id]);
};

/*
DEPT CREATION
*/
export const createDeptQuery = async ({ dept_name, dept_code, head_user_id }) => {
  const sql = `INSERT INTO depts (dept_name, dept_code, head_user_id) VALUES (?, ?, ?)`;
  const result = await query(sql, [dept_name, dept_code, head_user_id]);
  return result.insertId;
};


export const getAllDeptsQuery = async (search) => {
  let sql = `
    SELECT d.dept_id, d.dept_name, d.dept_code, u.full_name as head_name, u.email as head_email
    FROM depts d
    LEFT JOIN users u ON d.head_user_id = u.user_id
    WHERE 1=1
  `;
  const params = [];
  if (search) {
    sql += ` AND (d.dept_name LIKE ? OR d.dept_code LIKE ?)`;
    params.push(`%${search}%`, `%${search}%`);
  }
  return await query(sql, params);
};


export const createDeptHeadProfileQuery = async ({ user_id, dept_id }) => {
  const sql = `INSERT INTO dept_head_profiles (user_id, dept_id) VALUES (?, ?)`;
  return await query(sql, [user_id, dept_id]);
};


