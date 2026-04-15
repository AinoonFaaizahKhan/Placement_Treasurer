import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axiosInstance.js';

export const fetchAvailableMockTests = createAsyncThunk(
  'mockTest/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/mock-tests');
      return data.data.mock_tests;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const fetchUserTestStatuses = createAsyncThunk(
  'mockTest/fetchStatuses',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/mock-tests/statuses');
      return data.data.statuses;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const startMockTest = createAsyncThunk(
  'mockTest/start',
  async (testId, { rejectWithValue }) => {
    try {
      const { data } = await api.post(`/mock-tests/${testId}/start`);
      return data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const submitQuestionAnswer = createAsyncThunk(
  'mockTest/submitQuestion',
  async ({ testId, progId, payload }, { rejectWithValue }) => {
    try {
      const { data } = await api.post(`/mock-tests/${testId}/programs/${progId}/submit`, payload);
      return { progId: parseInt(progId), result: data.data };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const finishMockTest = createAsyncThunk(
  'mockTest/finish',
  async ({ testId, submissionId, force = false }, { rejectWithValue }) => {
    try {
      const { data } = await api.post(`/mock-tests/${testId}/submissions/${submissionId}/finish`, { force });
      return data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const createMockTestAdmin = createAsyncThunk(
  'mockTest/createAdmin',
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/admin/mock-tests', payload);
      return data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const fetchAdminMockTests = createAsyncThunk(
  'mockTest/fetchAdmin',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/admin/mock-tests');
      return data.data.mock_tests;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const deleteMockTestAdmin = createAsyncThunk(
  'mockTest/deleteAdmin',
  async (testId, { rejectWithValue }) => {
    try {
      await api.delete(`/admin/mock-tests/${testId}`);
      return testId;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

const mockTestSlice = createSlice({
  name: 'mockTest',
  initialState: {
    tests: [],
    adminTests: [],
    testStatuses: {},      // { [test_id]: { status, completed_at, ... } }
    activeTest: null,
    activeSubmission: null,
    activePrograms: [],
    answers: {},           // { [prog_id]: { status, attempts_used, score, ... } }
    testCompleted: false,  // true when the active test has been finalized
    loading: false,
    error: null,
  },
  reducers: {
    clearActiveTest(state) {
      state.activeTest = null;
      state.activeSubmission = null;
      state.activePrograms = [];
      state.answers = {};
      state.testCompleted = false;
    },
    markTestCompleted(state) {
      state.testCompleted = true;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch available tests (student)
      .addCase(fetchAvailableMockTests.pending, (state) => { state.loading = true; })
      .addCase(fetchAvailableMockTests.fulfilled, (state, action) => {
        state.loading = false;
        state.tests = action.payload;
      })
      .addCase(fetchAvailableMockTests.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Fetch user test statuses
      .addCase(fetchUserTestStatuses.fulfilled, (state, action) => {
        state.testStatuses = action.payload;
      })

      // Start test
      .addCase(startMockTest.pending, (state) => { state.loading = true; })
      .addCase(startMockTest.fulfilled, (state, action) => {
        state.loading = false;
        state.activeTest = action.payload.mock_test;
        state.activeSubmission = action.payload.submission;
        state.activePrograms = action.payload.programs;
        state.testCompleted = false;
        const mappedAnswers = {};
        action.payload.answers.forEach(ans => {
          mappedAnswers[ans.prog_id] = ans;
        });
        state.answers = mappedAnswers;
      })
      .addCase(startMockTest.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Submit question answer
      .addCase(submitQuestionAnswer.fulfilled, (state, action) => {
        const { progId, result } = action.payload;
        // Merge result into existing answer data, preserving code/language from prior state
        state.answers[progId] = {
          ...state.answers[progId],
          status: result.status,
          attempts_used: result.attempts_used,
          score: result.score,
          submitted: true
        };
      })

      // Finish test
      .addCase(finishMockTest.fulfilled, (state, action) => {
        state.testCompleted = true;
      })

      // Admin: fetch tests
      .addCase(fetchAdminMockTests.pending, (state) => { state.loading = true; })
      .addCase(fetchAdminMockTests.fulfilled, (state, action) => {
        state.loading = false;
        state.adminTests = action.payload;
      })
      .addCase(fetchAdminMockTests.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Admin: delete test
      .addCase(deleteMockTestAdmin.fulfilled, (state, action) => {
        const deletedId = action.payload;
        // Use == for type-safe comparison (payload could be string or number)
        state.adminTests = state.adminTests.filter(t => String(t.test_id) !== String(deletedId));
      });
  }
});

export const { clearActiveTest, markTestCompleted } = mockTestSlice.actions;
export default mockTestSlice.reducer;
