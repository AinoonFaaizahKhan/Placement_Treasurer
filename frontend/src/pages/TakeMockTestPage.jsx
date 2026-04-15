import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import { startMockTest, submitQuestionAnswer, finishMockTest, clearActiveTest, markTestCompleted } from '../store/slices/mockTestSlice.js';
import toast from 'react-hot-toast';

const TakeMockTestPage = () => {
  const { testId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { activeTest, activeSubmission, activePrograms, answers, loading, testCompleted } = useSelector((state) => state.mockTest);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(null);
  const [codes, setCodes] = useState({});
  const [selectedLanguage, setSelectedLanguage] = useState({});
  const [finishing, setFinishing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const timerRef = useRef(null);
  const finishCalledRef = useRef(false);

  useEffect(() => {
    dispatch(startMockTest(testId)).unwrap().then((data) => {
      // If submission is already completed, block re-entry
      if (data.submission?.completed_at) {
        toast.error("This test has already been completed.");
        dispatch(markTestCompleted());
      }
    }).catch(err => {
      toast.error(err || "Failed to start test");
      navigate('/mock-tests');
    });
    return () => {
      clearInterval(timerRef.current);
    };
  }, [dispatch, testId, navigate]);

  // Timer setup
  useEffect(() => {
    if (activeTest && activeSubmission && !testCompleted) {
      const start = new Date(activeSubmission.started_at).getTime();
      const end = start + activeTest.duration_minutes * 60000;
      
      timerRef.current = setInterval(() => {
        const now = Date.now();
        const diff = Math.max(0, Math.floor((end - now) / 1000));
        setTimeLeft(diff);
        
        if (diff === 0) {
          clearInterval(timerRef.current);
          // Auto-finalize with force=true
          handleFinishTest(true);
        }
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [activeTest, activeSubmission, testCompleted]);

  // Pre-fill answers from state
  useEffect(() => {
    if (activePrograms?.length > 0) {
      const initialCodes = {};
      const initialLangs = {};
      activePrograms.forEach(prog => {
        const existingAns = answers[prog.prog_id];
        initialCodes[prog.prog_id] = existingAns?.code || '';
        
        let supported = [];
        try { supported = JSON.parse(prog.supported_languages); } catch(e) {}
        if (!Array.isArray(supported)) supported = ["python", "java", "cpp"];
        
        initialLangs[prog.prog_id] = existingAns?.language || supported[0] || 'python';
      });
      setCodes(initialCodes);
      setSelectedLanguage(initialLangs);
    }
  }, [activePrograms, answers]);

  const handleFinishTest = useCallback(async (autoSubmit = false) => {
    // Prevent duplicate calls
    if (finishCalledRef.current || finishing) return;
    
    if (!autoSubmit) {
      // Manual finish: check all questions are submitted
      const submittedCount = activePrograms.filter(p => 
        answers[p.prog_id]?.status === 'ACCEPTED' || answers[p.prog_id]?.status === 'WRONG_ANSWER'
      ).length;
      
      if (submittedCount < activePrograms.length) {
        toast.error(`You must submit all ${activePrograms.length} questions before finishing. You have submitted ${submittedCount} so far.`);
        return;
      }
      if (!window.confirm("Are you sure you want to finish the test? You cannot return.")) return;
    }
    
    finishCalledRef.current = true;
    setFinishing(true);
    
    try {
      await dispatch(finishMockTest({ 
        testId, 
        submissionId: activeSubmission?.test_submission_id,
        force: autoSubmit
      })).unwrap();
      
      clearInterval(timerRef.current);
      
      if (autoSubmit) {
        toast.success("⏱ Time's up! Test auto-finalized with your submitted answers.");
      } else {
        toast.success("Test Submitted Successfully!");
      }
      
      // Small delay so user sees the toast
      setTimeout(() => {
        dispatch(clearActiveTest());
        navigate('/mock-tests');
      }, 1500);
    } catch (e) {
      toast.error(e || "Failed to finish test.");
      finishCalledRef.current = false;
      setFinishing(false);
    }
  }, [dispatch, testId, activeSubmission, activePrograms, answers, finishing, navigate]);

  const submitQuestion = async (progId) => {
    if (submitting || testCompleted) return;
    setSubmitting(true);
    try {
      await dispatch(submitQuestionAnswer({
        testId,
        progId,
        payload: {
          lang: selectedLanguage[progId],
          code: codes[progId],
          test_submission_id: activeSubmission.test_submission_id
        }
      })).unwrap();
      toast.success("Question Evaluation Completed");
    } catch (err) {
      toast.error(err || "Evaluation failed");
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (seconds) => {
    if (seconds === null) return "--:--:--";
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    if(h > 0) return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Derived state
  const isQuestionSubmitted = (progId) => {
    const ans = answers[progId];
    return ans?.status === 'ACCEPTED' || ans?.status === 'WRONG_ANSWER';
  };

  const submittedCount = activePrograms?.filter(p => isQuestionSubmitted(p.prog_id)).length || 0;
  const allSubmitted = activePrograms?.length > 0 && submittedCount === activePrograms.length;
  const isTimerCritical = timeLeft !== null && timeLeft <= 60;

  if (loading || !activeTest) {
    return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div></div>;
  }

  // If test is already completed, show a results summary
  if (testCompleted) {
    return (
      <div className="h-screen flex items-center justify-center bg-dark-900">
        <div className="bg-dark-800 rounded-2xl border border-dark-700 p-8 max-w-md w-full mx-4 text-center">
          <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-emerald-400" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Test Already Completed</h2>
          <p className="text-dark-400 mb-6">You have already completed this mock test. Re-attempts are not allowed.</p>
          <button
            onClick={() => { dispatch(clearActiveTest()); navigate('/mock-tests'); }}
            className="px-6 py-2.5 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-500 transition-colors"
          >
            Back to Mock Tests
          </button>
        </div>
      </div>
    );
  }

  const currentProg = activePrograms[currentIndex];
  if (!currentProg) return null;

  const currentAnswer = answers[currentProg.prog_id];
  const attemptsUsed = currentAnswer?.attempts_used || 0;
  const maxAttempts = activeTest.max_attempts_per_question;
  const questionSubmitted = isQuestionSubmitted(currentProg.prog_id);
  const isLocked = attemptsUsed >= maxAttempts || timeLeft === 0 || finishing;

  return (
    <div className="h-screen flex flex-col bg-dark-900">
      
      {/* Global Banner */}
      <div className="bg-dark-800 text-white p-3 flex justify-between items-center shadow-md shrink-0 border-b border-dark-700">
        <div className="font-bold text-lg text-primary-400">{activeTest.title}</div>
        <div className={`text-xl font-mono tracking-wider font-extrabold flex items-center gap-2 ${isTimerCritical ? 'text-rose-400 animate-pulse' : ''}`}>
            <span className="text-amber-400">⏱</span> {formatTime(timeLeft)}
        </div>
        <div className="flex items-center gap-3">
           <span className="text-sm text-dark-400 hidden sm:inline">
             {submittedCount}/{activePrograms.length} submitted
           </span>
           <button 
             onClick={() => handleFinishTest(false)} 
             disabled={!allSubmitted || finishing}
             title={!allSubmitted ? `Submit all ${activePrograms.length} questions first (${submittedCount} done)` : 'Finish and submit the test'}
             className={`px-4 py-1.5 rounded-lg shadow-sm font-semibold transition text-sm ${
               allSubmitted && !finishing
                 ? 'bg-rose-500 hover:bg-rose-600 cursor-pointer' 
                 : 'bg-dark-600 text-dark-400 cursor-not-allowed'
             }`}
           >
             {finishing ? 'Finishing...' : 'Finish Test'}
           </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        
        {/* Sidebar Navigation */}
        <div className="w-1/4 max-w-xs border-r border-dark-700 bg-dark-800 overflow-y-auto p-4 shrink-0 flex flex-col">
          <h2 className="font-bold text-dark-300 mb-4 uppercase text-xs tracking-wider">Questions</h2>
          <div className="flex-1 space-y-2">
            {activePrograms.map((p, idx) => {
              const submitted = isQuestionSubmitted(p.prog_id);
              const answerData = answers[p.prog_id];
              
              return (
                <button
                  key={p.prog_id}
                  onClick={() => setCurrentIndex(idx)}
                  className={`w-full text-left p-3 rounded-lg border transition ${currentIndex === idx ? 'border-primary-500 bg-primary-500/10' : 'border-dark-700 hover:bg-dark-700'}`}
                >
                  <div className="flex justify-between items-center">
                    <div className="truncate text-sm font-medium text-dark-200 pr-2">
                      {idx + 1}. {p.title}
                    </div>
                    {submitted ? (
                      answerData?.status === 'ACCEPTED' ? (
                        <span className="w-3 h-3 rounded-full bg-emerald-500 flex-shrink-0 shadow-glow-green"></span>
                      ) : (
                        <span className="w-3 h-3 rounded-full bg-rose-500 flex-shrink-0"></span>
                      )
                    ) : (
                      <span className="w-3 h-3 rounded-full border border-dark-500 flex-shrink-0"></span>
                    )}
                  </div>
                  {/* Submitted badge */}
                  {submitted && (
                    <span className={`mt-1.5 inline-block text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                      answerData?.status === 'ACCEPTED' 
                        ? 'bg-emerald-500/20 text-emerald-400' 
                        : 'bg-rose-500/20 text-rose-400'
                    }`}>
                      {answerData?.status === 'ACCEPTED' ? '✓ Accepted' : '✗ Wrong Answer'}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Progress summary at bottom of sidebar */}
          <div className="mt-4 pt-4 border-t border-dark-700">
            <div className="text-xs text-dark-400 mb-2">Progress</div>
            <div className="w-full bg-dark-700 rounded-full h-2">
              <div 
                className="bg-primary-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${activePrograms.length > 0 ? (submittedCount / activePrograms.length) * 100 : 0}%` }}
              ></div>
            </div>
            <div className="text-xs text-dark-400 mt-1">{submittedCount}/{activePrograms.length} submitted</div>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 flex flex-col overflow-hidden bg-dark-900">
          
          <div className="p-6 border-b border-dark-700 shrink-0">
             <div className="flex justify-between items-start mb-4">
                <h1 className="text-2xl font-bold text-white">Q{currentIndex + 1}. {currentProg.title}</h1>
                <div className="flex gap-2 items-center">
                   <span className="bg-dark-800 text-xs px-3 py-1.5 rounded-full border border-dark-600 text-dark-300 shadow">Difficulty: {currentProg.difficulty}</span>
                   {questionSubmitted && (
                     <span className={`text-xs px-3 py-1.5 rounded-full font-semibold ${
                       currentAnswer?.status === 'ACCEPTED' 
                         ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                         : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                     }`}>
                       {currentAnswer?.status === 'ACCEPTED' ? '✓ Submitted — Accepted' : '✗ Submitted — Wrong Answer'}
                     </span>
                   )}
                </div>
             </div>
             <p className="text-dark-300 whitespace-pre-wrap font-sans leading-relaxed">
               {currentProg.description}
             </p>
          </div>

          <div className="flex-1 p-4 flex flex-col overflow-hidden gap-2">
              <div className="flex justify-between items-center shrink-0">
                 <select
                    className="bg-dark-800 border-dark-600 text-dark-200 text-sm rounded-lg focus:border-primary-500 focus:ring focus:ring-primary-500/20 px-3 py-1.5"
                    value={selectedLanguage[currentProg.prog_id] || ''}
                    onChange={(e) => setSelectedLanguage(prev => ({...prev, [currentProg.prog_id]: e.target.value}))}
                    disabled={isLocked}
                 >
                    <option value="python">Python</option>
                    <option value="java">Java</option>
                    <option value="cpp">C++</option>
                 </select>
                 
                 <div className="text-sm font-semibold flex items-center gap-4">
                    <span className={attemptsUsed >= maxAttempts ? 'text-rose-500' : 'text-dark-400'}>Attempts: {attemptsUsed}/{maxAttempts}</span>
                    {currentAnswer?.status && (
                       <span className={`px-2 py-0.5 rounded text-xs text-white ${currentAnswer.status === 'ACCEPTED' ? 'bg-emerald-600' : 'bg-rose-600'}`}>
                          {currentAnswer.status}
                       </span>
                    )}
                 </div>
              </div>

              <textarea 
                 value={codes[currentProg.prog_id] || ''}
                 onChange={(e) => setCodes(prev => ({...prev, [currentProg.prog_id]: e.target.value}))}
                 disabled={isLocked}
                 className="flex-1 w-full bg-dark-800 border border-dark-700 rounded-xl p-4 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 text-gray-200 resize-none shadow-inner"
                 placeholder="Write your code here..."
              />
          </div>

          <div className="p-4 border-t border-dark-700 flex justify-between items-center shrink-0 bg-dark-900">
             <button
               onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
               disabled={currentIndex === 0}
               className="px-4 py-2 border border-dark-600 text-dark-300 rounded-lg hover:bg-dark-800 disabled:opacity-50 transition"
             >
               Previous
             </button>
             
             <button
               onClick={() => submitQuestion(currentProg.prog_id)}
               disabled={isLocked || submitting}
               className="px-8 py-2 bg-primary-600 text-white rounded-lg font-bold shadow hover:bg-primary-500 disabled:opacity-50 disabled:bg-dark-700 disabled:text-dark-400 transition"
             >
               {submitting ? 'Evaluating...' : isLocked ? 'Locked' : 'Submit Question'}
             </button>

             <button
               onClick={() => setCurrentIndex(prev => Math.min(activePrograms.length - 1, prev + 1))}
               disabled={currentIndex === activePrograms.length - 1}
               className="px-4 py-2 border border-dark-600 text-dark-300 rounded-lg hover:bg-dark-800 disabled:opacity-50 transition"
             >
               Next
             </button>
          </div>

        </div>

      </div>
    </div>
  );
};

export default TakeMockTestPage;
