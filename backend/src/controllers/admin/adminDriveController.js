// src/controllers/admin/adminDriveController.js

import catchAsync from "../../utils/catchAsync.js";
import AppError from "../../utils/appError.js";
import { 
  createDriveService, 
  getStudentIdByEmailService, 
  uploadProgramForDriveService,
  getSelectionsService
} from "../../services/admin/adminDriveService.js";
import { addFeedbackService } from "../../services/admin/adminFeedbackService.js";

/**
 * 🎓 Get All Selections (Placed Students)
 */
export const getSelectionsByBatch = catchAsync(async (req, res) => {
  const { batch_year } = req.query;
  const selections = await getSelectionsService(batch_year ? parseInt(batch_year, 10) : null);

  res.status(200).json({
    status: "success",
    count: selections.length,
    data: selections
  });
});


/**
 * ➕ Add Recruitment Drive
 */
export const addRecruitmentDrive = catchAsync(async (req, res) => {
  const companyId = req.params.companyId;
  const { batch_year, ctc_package, description } = req.body;

  if (!companyId) throw new AppError("Company ID is required", 400);

  const result = await createDriveService(companyId, { batch_year, ctc_package, description }, req.user.user_id);

  res.status(201).json({
    status: "success",
    data: result
  });
});

/**
 * 🔎 Get Student ID by Email
 */
export const getStudentStatusByEmail = catchAsync(async (req, res) => {
  const { email } = req.query;
  const studentId = await getStudentIdByEmailService(email);

  res.status(200).json({
    status: "success",
    data: { student_user_id: studentId }
  });
});

/**
 * ➕ Admin Upload Feedback via Email
 */
export const uploadFeedbackByEmail = catchAsync(async (req, res) => {
  const driveId = req.params.driveId;
  const { email, is_selected } = req.body;

  if (!driveId) throw new AppError("Drive ID is required", 400);
  if (!email) throw new AppError("Student Email is required", 400);
  const pdfUrl = req.body.pdf_url || (req.file ? `/uploads/feedbacks/${req.file.filename}` : null);
  
  if (!pdfUrl) throw new AppError("Feedback PDF or GDrive Link is required", 400);

  // 1️⃣ Lookup Student
  const studentUserId = await getStudentIdByEmailService(email);

  const result = await addFeedbackService({

    driveId: parseInt(driveId, 10),
    studentUserId,
    pdfUrl,
    isSelected: is_selected === "1" || is_selected === 1 ? 1 : 0
  });

  res.status(201).json({
    status: "success",
    data: result
  });
});

/**
 * ➕ Upload Program and Link to Drive
 */
export const uploadProgramForDrive = catchAsync(async (req, res) => {
  const driveId = req.params.driveId;
  const { 
    title, 
    description, 
    difficulty, 
    constraints_text, 
    time_limit_ms, 
    memory_limit_mb, 
    supported_languages, 
    testCases 
  } = req.body;

  if (!driveId) throw new AppError("Drive ID is required", 400);
  if (!title) throw new AppError("Program title is required", 400);
  if (!testCases || !Array.isArray(testCases)) throw new AppError("Test cases are required as an array", 400);

  // Parse supported_languages if it comes as string (likely JSON array from client)
  let langs = supported_languages;
  if (typeof supported_languages === 'string') {
    langs = JSON.parse(supported_languages);
  }

  const result = await uploadProgramForDriveService(
    driveId, 
    { title, description, difficulty, constraints_text, time_limit_ms, memory_limit_mb, supported_languages: langs }, 
    testCases, 
    req.user.user_id
  );

  res.status(201).json({
    status: "success",
    data: result
  });
});
