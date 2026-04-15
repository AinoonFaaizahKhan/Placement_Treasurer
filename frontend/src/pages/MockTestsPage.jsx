import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAvailableMockTests, fetchUserTestStatuses } from '../store/slices/mockTestSlice.js';
import { useNavigate } from 'react-router-dom';

const MockTestsPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { tests, testStatuses, loading } = useSelector((state) => state.mockTest);

  useEffect(() => {
    dispatch(fetchAvailableMockTests());
    dispatch(fetchUserTestStatuses());
  }, [dispatch]);

  const getTestStatus = (testId) => {
    const s = testStatuses[testId];
    if (!s) return 'not_started';
    return s.status; // 'in_progress' or 'completed'
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
            Completed
          </span>
        );
      case 'in_progress':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-400 border border-amber-500/30">
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" /></svg>
            In Progress
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-500/20 text-blue-400 border border-blue-500/30">
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
            Not Started
          </span>
        );
    }
  };

  const getButtonConfig = (status) => {
    switch (status) {
      case 'completed':
        return {
          text: 'Completed',
          disabled: true,
          className: 'w-full inline-flex justify-center items-center px-4 py-2 text-sm font-medium rounded-lg text-dark-400 bg-dark-700 border border-dark-600 cursor-not-allowed'
        };
      case 'in_progress':
        return {
          text: 'Resume Test',
          disabled: false,
          className: 'w-full inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-amber-600 hover:bg-amber-500 focus:outline-none transition-colors'
        };
      default:
        return {
          text: 'Start Test',
          disabled: false,
          className: 'w-full inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-primary-600 hover:bg-primary-500 focus:outline-none transition-colors'
        };
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 animate-slide-up">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-white">Mock Tests</h1>
        <p className="mt-2 text-dark-400">Practice tests to hone your skills.</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
        </div>
      ) : tests.length === 0 ? (
        <div className="text-center py-20 text-dark-400">No mock tests available currently.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tests.map((test) => {
            const status = getTestStatus(test.test_id);
            const btnCfg = getButtonConfig(status);
            const statusInfo = testStatuses[test.test_id];
            
            return (
              <div key={test.test_id} className="bg-dark-800 rounded-2xl shadow-lg border border-dark-700 overflow-hidden transform hover:-translate-y-1 transition duration-200">
                <div className="p-6">
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="text-xl font-bold text-white">{test.title}</h3>
                    {getStatusBadge(status)}
                  </div>
                  <p className="text-dark-300 mb-4 line-clamp-3">{test.description}</p>
                  
                  <div className="flex flex-wrap gap-2 mb-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-500/20 text-blue-400">
                      {test.duration_minutes} Mins
                    </span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-500/20 text-purple-400">
                      {test.total_questions} Questions
                    </span>
                  </div>

                  {/* Show score for completed tests */}
                  {status === 'completed' && statusInfo && (
                    <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-emerald-400 font-medium">Your Score</span>
                        <span className="text-lg font-bold text-emerald-300">{statusInfo.total_score}</span>
                      </div>
                    </div>
                  )}

                  {/* Show progress for in-progress tests */}
                  {status === 'in_progress' && statusInfo && (
                    <div className="mb-4 p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-amber-400 font-medium">Questions Answered</span>
                        <span className="text-sm font-bold text-amber-300">{statusInfo.questions_answered}/{test.total_questions}</span>
                      </div>
                    </div>
                  )}
                  
                  <button
                    onClick={() => {
                      if (status !== 'completed') {
                        navigate(`/mock-tests/${test.test_id}/take`);
                      }
                    }}
                    disabled={btnCfg.disabled}
                    className={btnCfg.className}
                  >
                    {status === 'completed' && (
                      <svg className="w-4 h-4 mr-1.5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                    )}
                    {btnCfg.text}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MockTestsPage;
