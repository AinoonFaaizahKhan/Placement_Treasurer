export default function YearSelector({ years, selectedDriveId, onSelect, isAdmin, onAddClick }) {
  return (
    <div className="flex items-center gap-3 mb-6 flex-wrap">
      <span className="text-dark-400 text-sm font-medium shrink-0">Recruitment Year:</span>
      <div className="flex flex-wrap gap-2 items-center">
        {years.map((y) => (
          <button
            key={y.drive_id}
            onClick={() => onSelect(y.drive_id)}
            className={`px-4 py-1.5 rounded-xl text-sm font-semibold transition-all duration-200
              ${selectedDriveId === y.drive_id
                ? 'bg-primary-600 text-white shadow-glow-blue'
                : 'bg-dark-800 border border-dark-600 text-dark-300 hover:border-primary-500/50 hover:text-white'}`}
          >
            {y.batch_year}
          </button>
        ))}

        {isAdmin && (
          <button
            onClick={onAddClick}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold border-2 border-dashed border-dark-600 text-dark-400 hover:border-primary-500 hover:text-primary-400 transition-all ml-2"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" />
            </svg>
            Add Year
          </button>
        )}
      </div>
    </div>
  );
}