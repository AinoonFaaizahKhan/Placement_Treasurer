import React, { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { createMockTestAdmin, fetchAdminMockTests } from '../../store/slices/mockTestSlice.js';
import { getAllPrograms } from '../../api/programAPI.js';
import toast from 'react-hot-toast';

const CreateMockTestModal = ({ onClose }) => {
  const dispatch = useDispatch();
  const [programs, setPrograms] = useState([]);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    duration_minutes: 60,
    max_attempts_per_question: 3,
  });
  
  const [selectedPrograms, setSelectedPrograms] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchProgs = async () => {
      try {
        const res = await getAllPrograms({ page: 1, limit: 100 });
        setPrograms(res?.data || []);
      } catch (err) {
        console.error("Failed to fetch programs", err);
      }
    };
    fetchProgs();
  }, []);

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const toggleProgram = (progId) => {
    setSelectedPrograms(prev => 
      prev.includes(progId) 
        ? prev.filter(id => id !== progId)
        : [...prev, progId]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.duration_minutes) {
      toast.error("Please fill required fields.");
      return;
    }
    setSubmitting(true);
    const payload = {
      ...formData,
      prog_ids: selectedPrograms
    };

    try {
      await dispatch(createMockTestAdmin(payload)).unwrap();
      toast.success("Mock Test Created Successfully");
      dispatch(fetchAdminMockTests());
      onClose();
    } catch (err) {
      toast.error(err || "Failed to create mock test");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-70 backdrop-blur-sm p-4">
      <div className="bg-dark-800 rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col pointer-events-auto border border-dark-700">
        <div className="p-6 border-b border-dark-700">
          <h2 className="text-2xl font-bold text-white">Create Mock Test</h2>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex-1">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-1">Title *</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                className="w-full px-4 py-2 bg-dark-900 border border-dark-600 rounded-lg focus:outline-none focus:border-primary-500 text-white"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-1">Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="3"
                className="w-full px-4 py-2 bg-dark-900 border border-dark-600 rounded-lg focus:outline-none focus:border-primary-500 text-white"
              ></textarea>
            </div>

            <div className="flex gap-4">
               <div className="flex-1">
                 <label className="block text-sm font-medium text-dark-300 mb-1">Duration (Minutes) *</label>
                 <input
                   type="number"
                   name="duration_minutes"
                   value={formData.duration_minutes}
                   onChange={handleChange}
                   min="1"
                   className="w-full px-4 py-2 bg-dark-900 border border-dark-600 rounded-lg focus:outline-none focus:border-primary-500 text-white"
                   required
                 />
               </div>
               <div className="flex-1">
                 <label className="block text-sm font-medium text-dark-300 mb-1">Max Attempts / Question</label>
                 <input
                   type="number"
                   name="max_attempts_per_question"
                   value={formData.max_attempts_per_question}
                   onChange={handleChange}
                   min="1"
                   className="w-full px-4 py-2 bg-dark-900 border border-dark-600 rounded-lg focus:outline-none focus:border-primary-500 text-white"
                 />
               </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2 mt-4 text-lg">Select Programs / Questions</label>
              <div className="bg-dark-900 border border-dark-600 rounded-lg max-h-48 overflow-y-auto p-4 space-y-2">
                {programs && programs.length > 0 ? (
                  programs.map(prog => (
                    <label key={prog.prog_id} className="flex items-center space-x-3 cursor-pointer p-2 hover:bg-dark-700 rounded transition-colors">
                      <input
                        type="checkbox"
                        checked={selectedPrograms.includes(prog.prog_id)}
                        onChange={() => toggleProgram(prog.prog_id)}
                        className="form-checkbox h-5 w-5 text-primary-600 bg-dark-800 border-dark-500 rounded focus:ring-primary-500"
                      />
                      <span className="text-white">
                        {prog.title}
                        <span className="ml-2 text-xs text-dark-400 border border-dark-600 rounded px-1">{prog.difficulty}</span>
                      </span>
                    </label>
                  ))
                ) : (
                  <p className="text-dark-500 text-sm">No programs available to select. Navigate to programs page to create some first.</p>
                )}
              </div>
            </div>

          </div>
        </form>

        <div className="p-6 border-t border-dark-700 flex justify-end gap-3 bg-dark-800">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-dark-300 bg-dark-700 rounded-lg hover:bg-dark-600 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="px-5 py-2 text-white bg-primary-600 rounded-lg hover:bg-primary-500 disabled:opacity-50 transition-colors"
          >
            {submitting ? 'Creating...' : 'Create Test'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateMockTestModal;
