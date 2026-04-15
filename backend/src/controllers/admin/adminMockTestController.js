import catchAsync from "../../utils/catchAsync.js";
import AppError from "../../utils/appError.js";
import {
  createMockTestQuery,
  linkProgramsToMockTestQuery,
  getAllMockTestsAdminQuery,
  getMockTestByIdQuery,
  getQuestionsForMockTestQuery,
  getMockTestSubmissionsQuery,
  deleteMockTestQuery
} from "../../queries/admin/adminMockTestQueries.js";

export const createMockTest = catchAsync(async (req, res, next) => {
  const { title, description, duration_minutes, max_attempts_per_question, prog_ids } = req.body;

  if (!title || !duration_minutes) {
    return next(new AppError("Title and duration are required.", 400));
  }

  const created_by = req.user.user_id;

  const result = await createMockTestQuery(
    title,
    description,
    duration_minutes,
    max_attempts_per_question || 3,
    created_by
  );

  const test_id = result.insertId;

  if (prog_ids && prog_ids.length > 0) {
    await linkProgramsToMockTestQuery(test_id, prog_ids);
  }

  res.status(201).json({
    status: "success",
    message: "Mock test created successfully",
    data: { test_id }
  });
});

export const getAllMockTests = catchAsync(async (req, res, next) => {
  const mockTests = await getAllMockTestsAdminQuery();
  
  res.status(200).json({
    status: "success",
    data: { mock_tests: mockTests }
  });
});

export const getMockTestDetails = catchAsync(async (req, res, next) => {
  const { testId } = req.params;

  const mockTest = await getMockTestByIdQuery(testId);
  if (!mockTest) return next(new AppError("Mock test not found", 404));

  const questions = await getQuestionsForMockTestQuery(testId);
  mockTest.programs = questions;

  res.status(200).json({
    status: "success",
    data: { mock_test: mockTest }
  });
});

export const getMockTestSubmissions = catchAsync(async (req, res, next) => {
  const { testId } = req.params;
  
  const testDetails = await getMockTestByIdQuery(testId);
  if (!testDetails) {
    return next(new AppError("Mock test not found.", 404));
  }

  const submissions = await getMockTestSubmissionsQuery(testId);

  res.status(200).json({
    status: "success",
    data: {
      mock_test: testDetails,
      submissions
    }
  });
});

export const deleteMockTest = catchAsync(async (req, res, next) => {
  const { testId } = req.params;
  
  const mockTest = await getMockTestByIdQuery(testId);
  if (!mockTest) {
    return next(new AppError("Mock test not found.", 404));
  }

  await deleteMockTestQuery(testId);

  // Return 200 with JSON body (not 204) so frontend can parse the response
  res.status(200).json({
    status: "success",
    message: "Mock test deleted successfully.",
    data: null
  });
});
