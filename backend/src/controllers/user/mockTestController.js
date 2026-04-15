import catchAsync from "../../utils/catchAsync.js";
import AppError from "../../utils/appError.js";
import { query } from "../../utils/db.js";
import { executeCode } from "../../utils/codeExecutor.js";
import {
  getAvailableMockTestsQuery,
  getMockTestDetailsQuery,
  getMockTestProgramsQuery,
  checkExistingSubmissionQuery,
  startMockTestSubmissionQuery,
  getSubmissionsAnswersQuery,
  getSpecificAnswerQuery,
  insertOrUpdateAnswerQuery,
  finishMockTestSubmissionQuery,
  getUserTestStatusesQuery,
  getTotalQuestionsForTestQuery,
  getPublicTestCasesForMockTestQuery
} from "../../queries/user/mockTestQueries.js";

const runAgainstTestCases = async ({ code, lang, testCases, timeLimit, memoryLimit }) => {
  const results = [];
  for (const tc of testCases) {
    const result = await executeCode({
      code, lang, input: tc.input_data, timeLimit, memoryLimit,
    });

    if (result.error_type) {
      results.push({
        status: "failed",
        error_type: result.error_type,
      });
      continue;
    }

    const actual = result.stdout?.trim() ?? "";
    const expected = tc.expected_output?.trim() ?? "";
    const passed = actual === expected;

    results.push({
      status: passed ? "passed" : "failed",
      error_type: passed ? null : "WRONG_ANSWER",
    });
  }
  return results;
};

export const getAvailableMockTests = catchAsync(async (req, res, next) => {
  const tests = await getAvailableMockTestsQuery();
  res.status(200).json({ status: "success", data: { mock_tests: tests } });
});

// Get all test statuses for the logged-in user
export const getUserMockTestStatuses = catchAsync(async (req, res, next) => {
  const userId = req.user.user_id;
  const statuses = await getUserTestStatusesQuery(userId);
  
  // Map to a simple object keyed by test_id
  const statusMap = {};
  statuses.forEach(s => {
    statusMap[s.test_id] = {
      test_submission_id: s.test_submission_id,
      total_score: s.total_score,
      started_at: s.started_at,
      completed_at: s.completed_at,
      questions_answered: s.questions_answered,
      status: s.completed_at ? 'completed' : 'in_progress'
    };
  });

  res.status(200).json({
    status: "success",
    data: { statuses: statusMap }
  });
});

export const startMockTest = catchAsync(async (req, res, next) => {
  const { testId } = req.params;
  const userId = req.user.user_id;

  const testDetails = await getMockTestDetailsQuery(testId);
  if (!testDetails) return next(new AppError("Mock test not found.", 404));

  let submission = await checkExistingSubmissionQuery(testId, userId);

  // Block re-entry if the test is already completed
  if (submission && submission.completed_at) {
    return next(new AppError("You have already completed this test. Re-attempts are not allowed.", 403));
  }

  if (!submission) {
    const result = await startMockTestSubmissionQuery(testId, userId);
    submission = {
      test_submission_id: result.insertId,
      test_id: parseInt(testId),
      user_id: userId,
      started_at: new Date(),
      completed_at: null
    };
  }

  const programs = await getMockTestProgramsQuery(testId);
  const answers = await getSubmissionsAnswersQuery(submission.test_submission_id);

  // Fetch public test cases for all programs in this mock test
  const publicTestCasesRaw = await getPublicTestCasesForMockTestQuery(testId);
  // Group by prog_id for easy frontend lookup
  const publicTestCases = {};
  publicTestCasesRaw.forEach(tc => {
    if (!publicTestCases[tc.prog_id]) publicTestCases[tc.prog_id] = [];
    publicTestCases[tc.prog_id].push(tc);
  });

  res.status(200).json({
    status: "success",
    data: {
      mock_test: testDetails,
      submission,
      programs,
      answers,
      publicTestCases
    }
  });
});

export const submitQuestionAnswer = catchAsync(async (req, res, next) => {
  const { testId, progId } = req.params;
  const { lang, code, test_submission_id } = req.body;

  if (!lang || !code || !test_submission_id) {
    return next(new AppError("Lang, code, and submission ID are required.", 400));
  }

  const mockTest = await getMockTestDetailsQuery(testId);
  if (!mockTest) return next(new AppError("Mock test not found.", 404));

  // Check submission exists and is not already completed
  const submissions = await query(`SELECT * FROM mock_test_submissions WHERE test_submission_id = ?`, [test_submission_id]);
  if (!submissions.length) return next(new AppError("Submission not found.", 404));
  
  const submission = submissions[0];

  // Block submission if test is already finalized
  if (submission.completed_at) {
    return next(new AppError("This test has already been completed. No further submissions allowed.", 403));
  }

  // Time check
  const startedAt = new Date(submission.started_at).getTime();
  const now = Date.now();
  const elapsedMinutes = (now - startedAt) / 60000;

  if (elapsedMinutes > mockTest.duration_minutes) {
    return next(new AppError("Mock test time expired.", 400));
  }

  // Attempt check
  const priorAnswer = await getSpecificAnswerQuery(test_submission_id, progId);
  let attemptsUsed = priorAnswer ? priorAnswer.attempts_used : 0;

  if (attemptsUsed >= mockTest.max_attempts_per_question) {
    return next(new AppError("Max attempts reached for this question.", 400));
  }

  attemptsUsed += 1;

  const programs = await getMockTestProgramsQuery(testId);
  const program = programs.find(p => p.prog_id == progId);
  if (!program) return next(new AppError("Program not in mock test.", 400));

  const privateTestCases = await query(
    `SELECT test_case_id, input_data, expected_output
     FROM private_test_cases WHERE prog_id = ? ORDER BY display_order ASC`,
    [progId]
  );

  const results = await runAgainstTestCases({
    code,
    lang,
    testCases: privateTestCases,
    timeLimit: program.time_limit_ms,
    memoryLimit: program.memory_limit_mb,
  });

  const passedCount = results.filter((r) => r.status === "passed").length;
  const allPassed = privateTestCases.length > 0 && passedCount === privateTestCases.length;
  
  const status = allPassed ? "ACCEPTED" : "WRONG_ANSWER";
  
  // calculate score: difficulty-based points for full pass
  let scoreAwarded = 0;
  if (allPassed) {
     scoreAwarded = program.difficulty === "Hard" ? 30 : program.difficulty === "Medium" ? 20 : 10;
  }

  await insertOrUpdateAnswerQuery(
    test_submission_id, progId, code, lang, status, scoreAwarded, attemptsUsed
  );

  res.status(200).json({
    status: "success",
    data: { 
      status, 
      passedCount, 
      total: privateTestCases.length, 
      attempts_used: attemptsUsed, 
      maxAttempts: mockTest.max_attempts_per_question, 
      score: scoreAwarded,
      prog_id: parseInt(progId)
    }
  });
});

export const finishMockTest = catchAsync(async (req, res, next) => {
  const { testId, submissionId } = req.params;
  const { force } = req.body; // force=true when timer expires

  // Verify submission exists and belongs to this test
  const submissions = await query(
    `SELECT * FROM mock_test_submissions WHERE test_submission_id = ? AND test_id = ?`, 
    [submissionId, testId]
  );
  if (!submissions.length) return next(new AppError("Submission not found.", 404));

  const submission = submissions[0];

  // Block if already completed
  if (submission.completed_at) {
    return next(new AppError("This test has already been completed.", 400));
  }

  // Verify user owns this submission
  if (submission.user_id !== req.user.user_id) {
    return next(new AppError("Unauthorized.", 403));
  }

  const answers = await getSubmissionsAnswersQuery(submissionId);
  const totalQuestions = await getTotalQuestionsForTestQuery(testId);

  // If not force (manual finish), require all questions to be submitted
  if (!force && answers.length < totalQuestions) {
    return next(new AppError(
      `You must submit all ${totalQuestions} questions before finishing. You have submitted ${answers.length} so far.`, 
      400
    ));
  }
  
  // Calculate total score from submitted answers
  let totalScore = 0;
  answers.forEach(ans => {
    totalScore += ans.score;
  });

  await finishMockTestSubmissionQuery(submissionId, totalScore);

  res.status(200).json({
    status: "success",
    message: force 
      ? "Test auto-finalized due to timer expiry." 
      : "Test completed successfully.",
    data: { 
      total_score: totalScore,
      questions_submitted: answers.length,
      total_questions: totalQuestions
    }
  });
});
