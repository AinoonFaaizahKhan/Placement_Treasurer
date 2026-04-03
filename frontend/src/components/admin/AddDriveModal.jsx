import { useState } from 'react';
import { createDriveAPI } from '../../api/companyAPI';

export default function AddDriveModal({ isOpen, onClose, onSuccess, companyId }) {
  const [formData, setFormData] = useState({
    batch_year: new Date().getFullYear(),
    ctc_package: '',
    description: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      await createDriveAPI(companyId, formData);
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create recruitment drive');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
      <div className="bg-dark-800 border border-dark-700 rounded-2xl w-full max-w-md p-8 shadow-2xl animate-scale-in relative">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-dark-400 hover:text-white transition-colors"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <h2 className="text-2xl font-bold text-white mb-6">Add New Recruitment</h2>

        
        {error && <p className="text-rose-400 text-sm mb-4 bg-rose-400/10 p-3 rounded-lg border border-rose-400/20">{error}</p>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-dark-300 mb-1.5">Batch Year</label>
            <input
              type="number"
              required
              className="w-full bg-dark-700 border border-dark-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-primary-500 focus:outline-none transition-all"
              value={formData.batch_year}
              onChange={(e) => setFormData({ ...formData, batch_year: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-dark-300 mb-1.5">CTC Package</label>
            <input
              type="text"
              required
              placeholder="e.g. 12 LPA"
              className="w-full bg-dark-700 border border-dark-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-primary-500 focus:outline-none transition-all"
              value={formData.ctc_package}
              onChange={(e) => setFormData({ ...formData, ctc_package: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-dark-300 mb-1.5">Description</label>
            <textarea
              required
              rows={3}
              placeholder="About the recruitment drive..."
              className="w-full bg-dark-700 border border-dark-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-primary-500 focus:outline-none transition-all resize-none"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-dark-700 hover:bg-dark-600 text-white font-semibold py-2.5 rounded-xl transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 bg-primary-600 hover:bg-primary-500 disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl transition-all shadow-lg shadow-primary-900/20"
            >
              {isLoading ? 'Adding...' : 'Add Recruitment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
