// src/services/admin/adminDriveService.js

import AppError from "../../utils/appError.js";
import { 
  createDriveQuery, 
  linkProgramToDriveQuery, 
  findStudentByEmailQuery,
  getSelectionsByBatchQuery
} from "../../queries/admin/adminDriveQueries.js";

import { 
  createProgramQuery, 
  insertPublicTestcaseQuery, 
  insertPrivateTestcaseQuery 
} from "../../queries/admin/adminProgramQueries.js";

/**
 * ➕ Create Recruitment Drive Service
 */
export const createDriveService = async (companyId, data, createdBy) => {
  const { batch_year, ctc_package, description } = data;

  if (!batch_year || !ctc_package || !description) {
    throw new AppError("Batch year, CTC package, and description are required", 400);
  }

  const result = await createDriveQuery(companyId, batch_year, ctc_package, description, createdBy);

  return {
    message: "Recruitment drive created successfully",
    driveId: result.insertId
  };
};

/**
 * 🔎 Lookup Student ID by Email
 */
export const getStudentIdByEmailService = async (email) => {
  if (!email) throw new AppError("Email is required", 400);

  const students = await findStudentByEmailQuery(email);

  if (!students.length) {
    throw new AppError("No student found with this email", 404);
  }

  return students[0].user_id;
};

/**
 * ➕ Upload Program and Link to Drive Service
 */
export const uploadProgramForDriveService = async (driveId, programData, testCases, createdBy) => {
  const { 
    title, 
    description, 
    difficulty, 
    constraints_text, 
    time_limit_ms, 
    memory_limit_mb, 
    supported_languages 
  } = programData;

  // 1️⃣ Create Program
  // count testcases
  const publicCount = testCases.filter(tc => !tc.is_private).length;
  const privateCount = testCases.filter(tc => tc.is_private).length;

  const progResult = await createProgramQuery(
    title, 
    description, 
    difficulty, 
    constraints_text, 
    time_limit_ms || 2000, 
    memory_limit_mb || 256, 
    supported_languages, 
    publicCount, 
    privateCount, 
    createdBy
  );

  const progId = progResult.insertId;

  // 2️⃣ Insert Test Cases
  for (let i = 0; i < testCases.length; i++) {
    const { input_data, expected_output, display_order, is_private } = testCases[i];
    if (is_private) {
      await insertPrivateTestcaseQuery(progId, input_data, expected_output, display_order || (i + 1));
    } else {
      await insertPublicTestcaseQuery(progId, input_data, expected_output, display_order || (i + 1));
    }
  }

  // 3️⃣ Link Program back to Recruitment Drive
  await linkProgramToDriveQuery(driveId, progId, createdBy);

  return {
    message: "Program uploaded and linked to drive successfully",
    progId
  };
};

/**
 * 🎓 Get All Selections (Batch Wise)
 */
export const getSelectionsService = async (batchYear) => {
  const selections = await getSelectionsByBatchQuery(batchYear);
  return selections;
};

