import { useState } from 'react';
import { uploadProgramForDriveAPI } from '../../api/programAPI';

export default function AddProgramModal({ isOpen, onClose, onSuccess, driveId }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    difficulty: 'medium',
    constraints_text: '',
    time_limit_ms: 2000,
    memory_limit_mb: 256,
    supported_languages: ['java', 'cpp', 'python', 'c']
  });

  const [testCases, setTestCases] = useState([
    { input_data: '', expected_output: '', display_order: 1, is_private: false }
  ]);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleAddTestCase = () => {
    setTestCases([
      ...testCases,
      { input_data: '', expected_output: '', display_order: testCases.length + 1, is_private: false }
    ]);
  };

  const handleTestCaseChange = (index, field, value) => {
    const updated = [...testCases];
    updated[index][field] = value;
    setTestCases(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      await uploadProgramForDriveAPI(driveId, { ...formData, testCases });
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload program');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
      <div className="bg-dark-800 border border-dark-700 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-8 shadow-2xl animate-scale-in relative">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-dark-400 hover:text-white transition-colors"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <h2 className="text-2xl font-bold text-white mb-6">Upload Coding Program</h2>

        
        {error && <p className="text-rose-400 text-sm mb-6 bg-rose-400/10 p-3 rounded-lg border border-rose-400/20">{error}</p>}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-dark-300 mb-1.5">Program Title</label>
              <input
                type="text"
                required
                className="w-full bg-dark-700 border border-dark-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-primary-500 focus:outline-none"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-dark-300 mb-1.5">Description</label>
              <textarea
                required
                rows={4}
                className="w-full bg-dark-700 border border-dark-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-primary-500 focus:outline-none resize-none"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-dark-300 mb-1.5">Difficulty</label>
              <select
                className="w-full bg-dark-700 border border-dark-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-primary-500 focus:outline-none"
                value={formData.difficulty}
                onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-dark-300 mb-1.5">Constraints</label>
              <input
                type="text"
                className="w-full bg-dark-700 border border-dark-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-primary-500 focus:outline-none"
                placeholder="e.g. 1 <= N <= 10^5"
                value={formData.constraints_text}
                onChange={(e) => setFormData({ ...formData, constraints_text: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-dark-300 mb-1.5">Time Limit (ms)</label>
              <input
                type="number"
                required
                className="w-full bg-dark-700 border border-dark-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-primary-500 focus:outline-none"
                value={formData.time_limit_ms}
                onChange={(e) => setFormData({ ...formData, time_limit_ms: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-dark-300 mb-1.5">Memory Limit (MB)</label>
              <input
                type="number"
                required
                className="w-full bg-dark-700 border border-dark-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-primary-500 focus:outline-none"
                value={formData.memory_limit_mb}
                onChange={(e) => setFormData({ ...formData, memory_limit_mb: e.target.value })}
              />
            </div>
          </div>

          <div>
            <h3 className="text-lg font-bold text-white mb-4 flex items-center justify-between">
              Test Cases
              <button
                type="button"
                onClick={handleAddTestCase}
                className="text-xs bg-primary-600/20 text-primary-400 border border-primary-500/30 px-3 py-1 rounded-lg hover:bg-primary-600 hover:text-white transition-all"
              >
                + Add Test Case
              </button>
            </h3>
            
            <div className="space-y-4">
              {testCases.map((tc, idx) => (
                <div key={idx} className="bg-dark-900/50 border border-dark-700 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-xs font-bold text-dark-500 uppercase">Test Case #{idx + 1}</span>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={tc.is_private}
                        onChange={(e) => handleTestCaseChange(idx, 'is_private', e.target.checked)}
                        className="rounded border-dark-600 bg-dark-700 text-primary-600 focus:ring-primary-500"
                      />
                      <span className="text-xs text-dark-300">Private?</span>
                    </label>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <textarea
                      placeholder="Input data"
                      className="w-full bg-dark-700 border border-dark-600 rounded-lg px-3 py-2 text-white text-xs font-mono"
                      value={tc.input_data}
                      onChange={(e) => handleTestCaseChange(idx, 'input_data', e.target.value)}
                    />
                    <textarea
                      placeholder="Expected output"
                      className="w-full bg-dark-700 border border-dark-600 rounded-lg px-3 py-2 text-white text-xs font-mono"
                      value={tc.expected_output}
                      onChange={(e) => handleTestCaseChange(idx, 'expected_output', e.target.value)}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-4 pt-6 sticky bottom-0 bg-dark-800 py-4 border-t border-dark-700">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-dark-700 hover:bg-dark-600 text-white font-bold py-3 rounded-xl transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 bg-gradient-to-r from-primary-600 to-accent-600 hover:from-primary-500 hover:to-accent-500 disabled:opacity-50 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-primary-900/40"
            >
              {isLoading ? 'Uploading...' : 'Complete & Link to Drive'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
