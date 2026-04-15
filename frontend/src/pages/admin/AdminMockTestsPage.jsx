import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAdminMockTests, deleteMockTestAdmin } from '../../store/slices/mockTestSlice.js';
import CreateMockTestModal from '../../components/admin/CreateMockTestModal.jsx';
import ViewSubmissionsModal from '../../components/admin/ViewSubmissionsModal.jsx';
import toast from 'react-hot-toast';

const AdminMockTestsPage = () => {
  const dispatch = useDispatch();
  const { adminTests, loading } = useSelector((state) => state.mockTest);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewingTest, setViewingTest] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    dispatch(fetchAdminMockTests());
  }, [dispatch]);

  const handleDelete = async (testId) => {
    if (!window.confirm("Are you sure you want to delete this mock test? This will erase all its submissions and answers!")) return;
    setDeletingId(testId);
    try {
      await dispatch(deleteMockTestAdmin(testId)).unwrap();
      toast.success("Mock test deleted successfully.");
    } catch (err) {
      toast.error(err || "Failed to delete mock test.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="max-w-screen-xl mx-auto px-4 py-10 animate-slide-up">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold">Manage Mock Tests</h2>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-primary-600 hover:bg-primary-500 text-white px-4 py-2 rounded-lg shadow transition-all duration-200 font-medium"
        >
          Create Mock Test
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center p-10">
          <div className="animate-spin h-8 w-8 border-4 border-primary-500 rounded-full border-t-transparent"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {adminTests.map((test) => (
            <div key={test.test_id} className={`bg-dark-800 rounded-xl p-5 border border-dark-700 shadow hover:shadow-glow-blue transition-all duration-200 flex flex-col relative group ${deletingId === test.test_id ? 'opacity-50 pointer-events-none' : ''}`}>
              
              <button 
                onClick={() => handleDelete(test.test_id)}
                disabled={deletingId === test.test_id}
                className="absolute top-4 right-4 text-dark-500 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity p-1 bg-dark-900 rounded-lg hover:bg-rose-500/10 border border-dark-600 hover:border-rose-500/50"
                title="Delete Test"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>

              <h3 className="text-xl font-medium mb-2 text-white pr-8">{test.title}</h3>
              <p className="text-dark-400 text-sm mb-4 line-clamp-2">{test.description}</p>
              
              <div className="flex flex-wrap gap-2 mb-4">
                 <span className="bg-blue-500/20 text-blue-400 text-xs px-3 py-1 rounded-full font-medium">
                    {test.duration_minutes} Mins
                 </span>
                 <span className="bg-purple-500/20 text-purple-400 text-xs px-3 py-1 rounded-full font-medium">
                    {test.total_questions || 0} Qs
                 </span>
                 <span className="bg-orange-500/20 text-orange-400 text-xs px-3 py-1 rounded-full font-medium">
                    {test.max_attempts_per_question} Attempts
                 </span>
              </div>

              {/* Submission metrics */}
              <div className="flex gap-3 mb-4">
                <div className="flex-1 bg-dark-900 rounded-lg p-2.5 border border-dark-700 text-center">
                  <div className="text-lg font-bold text-amber-400">{test.total_attempts || 0}</div>
                  <div className="text-[10px] uppercase tracking-wider text-dark-500 font-medium">Attempts</div>
                </div>
                <div className="flex-1 bg-dark-900 rounded-lg p-2.5 border border-dark-700 text-center">
                  <div className="text-lg font-bold text-emerald-400">{test.total_completed || 0}</div>
                  <div className="text-[10px] uppercase tracking-wider text-dark-500 font-medium">Completed</div>
                </div>
              </div>

              <div className="mt-auto pt-4 border-t border-dark-700 flex justify-between items-center">
                <div className="text-xs text-dark-500">
                  {new Date(test.created_at).toLocaleDateString()}
                </div>
                <button 
                  onClick={() => setViewingTest(test)}
                  className="text-primary-400 hover:text-primary-300 text-sm font-medium hover:underline"
                >
                  View Submissions
                </button>
              </div>
            </div>
          ))}
          {adminTests.length === 0 && (
            <div className="col-span-full py-10 text-center text-dark-400">
              No mock tests created yet.
            </div>
          )}
        </div>
      )}

      {isModalOpen && (
        <CreateMockTestModal onClose={() => setIsModalOpen(false)} />
      )}
      
      {viewingTest && (
        <ViewSubmissionsModal 
           testId={viewingTest.test_id} 
           testTitle={viewingTest.title} 
           onClose={() => setViewingTest(null)} 
        />
      )}
    </div>
  );
};

export default AdminMockTestsPage;
