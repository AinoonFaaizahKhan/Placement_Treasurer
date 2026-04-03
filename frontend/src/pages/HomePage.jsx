import { useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import useCompanies from '../hooks/useCompanies.js';
import SortTabs from '../components/home/SortTabs.jsx';
import CompanyGrid from '../components/home/CompanyGrid.jsx';
import SearchBar from '../components/common/SearchBar.jsx';
import AddCompanyModal from '../components/admin/AddCompanyModal.jsx';

export default function HomePage() {
  const {
    companies, pagination, sort, search,
    currentPage, isLoading, error,
    handleSort, handleSearch, handlePage,
    refreshCompanies // Make sure to add this or use handlePage(1)
  } = useCompanies();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const user = useSelector((state) => state.auth.user);
  const isAdmin = user?.role === 'admin';

  return (
    <div className="max-w-screen-xl mx-auto px-4 py-10">
      <div className="mb-8 animate-slide-up flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-white mb-2">
            Placement{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-accent-400">
              Companies
            </span>
          </h1>
          <p className="text-dark-400">
            Explore companies that visited NEC campus for recruitment
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-2 bg-primary-600 hover:bg-primary-500 text-white font-bold px-6 py-3 rounded-2xl transition-all shadow-lg shadow-primary-900/20 active:scale-95 shrink-0"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            New Company
          </button>
        )}
      </div>

      <AddCompanyModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={() => handlePage(1)} 
      />


      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-8">
        <div className="flex-1 w-full sm:max-w-sm">
          <SearchBar
            value={search}
            onChange={handleSearch}
            placeholder="Search company name..."
          />
        </div>
        <SortTabs active={sort} onChange={handleSort} />
      </div>

      <CompanyGrid
        companies={companies}
        pagination={pagination}
        isLoading={isLoading}
        error={error}
        onPageChange={handlePage}
      />
    </div>
  );
}