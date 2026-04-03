// src/queries/admin/adminDriveQueries.js

import { query } from "../../utils/db.js";

/**
 * ➕ Create Recruitment Drive
 */
export const createDriveQuery = async (companyId, batchYear, ctcPackage, description, createdBy) => {
  return await query(
    `INSERT INTO recruitment_drives (company_id, batch_year, ctc_package, description, created_by)
     VALUES (?, ?, ?, ?, ?)`,
    [companyId, batchYear, ctcPackage, description, createdBy]
  );
};

/**
 * 🔗 Link Program to Drive
 */
export const linkProgramToDriveQuery = async (driveId, progId, assignedBy) => {
  return await query(
    `INSERT INTO recruitment_programs (drive_id, prog_id, assigned_by)
     VALUES (?, ?, ?)`,
    [driveId, progId, assignedBy]
  );
};

/**
 * 🔍 Find Student by Email
 */
export const findStudentByEmailQuery = async (email) => {
  return await query(
    `SELECT u.user_id, u.role, sp.dept_id, sp.reg_no
     FROM users u
     LEFT JOIN student_profiles sp ON u.user_id = sp.user_id
     WHERE u.email = ? AND u.role = 'student'`,
    [email]
  );
};

/**
 * 🎓 Get All Placed Students (Selections)
 */

export const getSelectionsByBatchQuery = async (batchYear) => {
  let sql = `
    SELECT 
      u.full_name, u.email, sp.reg_no,
      c.company_name, c.logo_url,
      rd.batch_year, rd.ctc_package,
      pf.feedback_pdf_url, pf.submitted_at
     FROM placement_feedbacks pf
     JOIN recruitment_drives rd ON pf.drive_id = rd.drive_id
     JOIN companies c ON rd.company_id = c.company_id
     JOIN users u ON pf.student_user_id = u.user_id
     JOIN student_profiles sp ON u.user_id = sp.user_id
     WHERE pf.is_selected = 1
  `;
  const params = [];

  if (batchYear) {
    sql += ` AND rd.batch_year = ?`;
    params.push(batchYear);
  }

  sql += ` ORDER BY rd.batch_year DESC, pf.submitted_at DESC`;

  return await query(sql, params);
};

