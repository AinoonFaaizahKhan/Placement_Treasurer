import React, { useEffect, useState } from 'react';
import axiosInstance from '../../api/axiosInstance.js';

const ViewSubmissionsModal = ({ testId, testTitle, onClose }) => {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSubmissions = async () => {
      try {
        const { data } = await axiosInstance.get(`/admin/mock-tests/${testId}/submissions`);
        setSubmissions(data.data.submissions);
      } catch (err) {
        console.error("Failed to fetch submissions", err);
      } finally {
        setLoading(false);
      }
    };
    fetchSubmissions();
  }, [testId]);

  const completedCount = submissions.filter(s => s.completed_at).length;
  const inProgressCount = submissions.filter(s => !s.completed_at).length;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black bg-opacity-70 backdrop-blur-sm p-4">
      <div className="bg-dark-800 rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col pointer-events-auto border border-dark-700">
        <div className="p-6 border-b border-dark-700 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-white">Submissions</h2>
            <p className="text-sm text-primary-400 mt-1">{testTitle}</p>
            {!loading && submissions.length > 0 && (
              <div className="flex gap-3 mt-2">
                <span className="text-xs bg-dark-700 px-2 py-0.5 rounded text-dark-300">
                  Total: <strong className="text-white">{submissions.length}</strong>
                </span>
                <span className="text-xs bg-emerald-500/10 px-2 py-0.5 rounded text-emerald-400">
                  Completed: <strong>{completedCount}</strong>
                </span>
                <span className="text-xs bg-amber-500/10 px-2 py-0.5 rounded text-amber-400">
                  In Progress: <strong>{inProgressCount}</strong>
                </span>
              </div>
            )}
          </div>
          <button onClick={onClose} className="text-dark-400 hover:text-white transition-colors">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        <div className="p-6 flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex justify-center p-10">
              <div className="animate-spin h-8 w-8 border-4 border-primary-500 rounded-full border-t-transparent"></div>
            </div>
          ) : submissions.length === 0 ? (
            <div className="text-center py-10 text-dark-400">
              No one has submitted this test yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left text-dark-200">
                <thead className="text-xs uppercase bg-dark-900 text-dark-400">
                  <tr>
                    <th className="px-4 py-3 rounded-tl-lg">Student</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Score</th>
                    <th className="px-4 py-3">Qs Attempted</th>
                    <th className="px-4 py-3">Started At</th>
                    <th className="px-4 py-3 rounded-tr-lg">Completed At</th>
                  </tr>
                </thead>
                <tbody>
                  {submissions.map((sub) => (
                    <tr key={sub.test_submission_id} className="border-b border-dark-700 hover:bg-dark-700/50">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-white">{sub.full_name}</div>
                        <div className="text-xs text-dark-400">{sub.email}</div>
                      </td>
                      <td className="px-4 py-3">
                        {sub.completed_at ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-400">
                            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                            Completed
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-400">
                            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" /></svg>
                            In Progress
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className="bg-primary-500/20 text-primary-400 py-1 px-2 rounded font-bold">
                          {sub.total_score}
                        </span>
                      </td>
                      <td className="px-4 py-3">{sub.questions_attempted}</td>
                      <td className="px-4 py-3">{new Date(sub.started_at).toLocaleString()}</td>
                      <td className="px-4 py-3">
                        {sub.completed_at 
                          ? new Date(sub.completed_at).toLocaleString() 
                          : <span className="text-dark-500 text-xs">—</span>
                        }
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ViewSubmissionsModal;
