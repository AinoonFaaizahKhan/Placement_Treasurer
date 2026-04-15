import express from "express";
import {
  getAvailableMockTests,
  startMockTest,
  submitQuestionAnswer,
  finishMockTest,
  getUserMockTestStatuses
} from "../../controllers/user/mockTestController.js";
import { protect } from "../../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.get("/", getAvailableMockTests);
router.get("/statuses", getUserMockTestStatuses);
router.post("/:testId/start", startMockTest);
router.post("/:testId/programs/:progId/submit", submitQuestionAnswer);
router.post("/:testId/submissions/:submissionId/finish", finishMockTest);

export default router;
