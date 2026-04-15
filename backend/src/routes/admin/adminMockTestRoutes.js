import express from "express";
import { protect, restrictTo } from "../../middleware/authMiddleware.js";
import {
  createMockTest,
  getAllMockTests,
  getMockTestDetails,
  getMockTestSubmissions,
  deleteMockTest
} from "../../controllers/admin/adminMockTestController.js";

const router = express.Router();

router.use(protect);
router.use(restrictTo("admin"));

router.route("/")
  .post(createMockTest)
  .get(getAllMockTests);

router.route("/:testId")
  .get(getMockTestDetails)
  .delete(deleteMockTest);

router.route("/:testId/submissions")
  .get(getMockTestSubmissions);

export default router;
