// src/routes/admin/adminDriveRoutes.js

import express from "express";
import { protect } from "../../middleware/authMiddleware.js";
import { restrictTo } from "../../middleware/roleMiddleware.js";
import uploadFeedback from "../../utils/multerFeedback.js";
import validate from "../../middleware/validationMiddleware.js";
import { 
  addDriveSchema, 
  uploadFeedbackByEmailSchema, 
  uploadProgramSchema 
} from "../../validators/driveValidator.js";
import { 
  addRecruitmentDrive, 
  getStudentStatusByEmail, 
  uploadFeedbackByEmail, 
  uploadProgramForDrive,
  getSelectionsByBatch 
} from "../../controllers/admin/adminDriveController.js";


const router = express.Router();

// 🔐 Middleware: Admin only
router.use(protect);
router.use(restrictTo("admin"));

/**
 * ➕ Add Recruitment Drive to Company
 */
router.post(
  "/company/:companyId/drives", 
  validate(addDriveSchema), 
  addRecruitmentDrive
);

/**
 * 🔎 Lookup Student ID by Email
 */
router.get("/students/lookup", getStudentStatusByEmail);

/**
 * 🎓 Get All Selections (Batch Wise)
 */
router.get("/selections", getSelectionsByBatch);

router.post(
  "/drives/:driveId/feedback", 
  uploadFeedback.single("feedback_pdf"), 
  validate(uploadFeedbackByEmailSchema),
  uploadFeedbackByEmail
);

/**
 * ➕ Upload Program and Link to Drive
 */
router.post(
  "/drives/:driveId/programs", 
  validate(uploadProgramSchema),
  uploadProgramForDrive
);


export default router;
