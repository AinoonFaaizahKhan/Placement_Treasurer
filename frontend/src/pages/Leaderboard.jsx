import { useEffect, useState, useCallback, useMemo } from "react";
import { getLeaderboardAPI } from "../api/leaderboardAPI";
import Spinner from "../components/common/Spinner";
import Pagination from "../components/common/Pagination";

const DEPT_MAP = {
  1: "CSE",
  2: "IT",
  3: "ECE",
  4: "EEE",
  5: "MECH",
  6: "AIDS"
};

export default function Leaderboard() {
  const [students, setStudents] = useState([]);
  const [availableBatches, setAvailableBatches] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0, limit: 10 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({ batch: '', deptId: '' });

  const fetchLeaderboard = useCallback(async (pageNo = 1) => {
    try {
      setLoading(true);
      setError("");
      const res = await getLeaderboardAPI({ 
        page: pageNo, 
        limit: 10,
        batch: filters.batch,
        dept: filters.deptId
      });

      if (res.status === "success") {
        setStudents(res.data || []);
        setAvailableBatches(res.availableBatches || []);
        setPagination({
          page: res.page,
          totalPages: res.totalPages,
          total: res.totalStudents,
          limit: 10,
          hasNextPage: res.page < res.totalPages,
          hasPrevPage: res.page > 1
        });
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to load leaderboard");
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchLeaderboard(1);
  }, [filters, fetchLeaderboard]);

  const handlePageChange = (newPage) => {
    fetchLeaderboard(newPage);
  };

  const topThree = useMemo(() => students.slice(0, 3), [students]);
  const others = useMemo(() => students.slice(3), [students]);

  return (
    <div className="max-w-screen-xl mx-auto px-4 py-12 animate-fade-in text-white">
      {/* Header section with minimal elegance */}
      <div className="text-center mb-16">
        <h1 className="text-6xl font-black mb-4 tracking-tighter">
          Global <span className="text-primary-500">Leaderboard</span>
        </h1>
        <p className="text-dark-400 font-bold uppercase tracking-[0.3em] text-xs">Elite Coding Performance</p>
      </div>

      {/* Modern Filter Dropdown */}
      <div className="flex justify-center mb-16">
        <div className="group relative">
          <div className="absolute inset-0 bg-primary-600/20 blur-2xl rounded-full opacity-0 group-hover:opacity-100 transition-all"></div>
          <select 
            className="relative bg-dark-800 border-2 border-dark-700 hover:border-primary-500/50 rounded-2xl px-8 py-4 text-sm font-black text-white focus:ring-4 focus:ring-primary-500/20 outline-none transition-all cursor-pointer appearance-none min-w-[240px] text-center"
            value={filters.batch}
            onChange={(e) => setFilters(prev => ({ ...prev, batch: e.target.value }))}
          >
            <option value="">All Batch Years</option>
            {availableBatches.map(year => (
              <option key={year} value={year}>{year} Graduation</option>
            ))}
          </select>
          <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-dark-500">
             <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
             </svg>
          </div>
        </div>
      </div>

      {loading && pagination.page === 1 ? (
        <div className="flex flex-col items-center justify-center py-40">
          <Spinner size="xl" />
          <p className="mt-6 text-dark-500 font-black animate-pulse uppercase text-[10px] tracking-widest">Compiling rankings...</p>
        </div>
      ) : error ? (
        <div className="text-center py-20 bg-rose-500/5 border border-rose-500/20 rounded-[3rem]">
          <p className="text-rose-400 font-bold mb-6">{error}</p>
          <button onClick={() => fetchLeaderboard(1)} className="bg-dark-800 px-8 py-3 rounded-2xl border border-dark-700 font-black uppercase text-xs hover:bg-dark-700 transition-all">Retry Link</button>
        </div>
      ) : students.length === 0 ? (
        <div className="text-center py-32 bg-dark-800/10 rounded-[4rem] border-2 border-dashed border-dark-700/50">
          <p className="text-dark-500 font-black uppercase tracking-widest">No candidates recorded for this segment</p>
        </div>
      ) : (
        <>
          {/* Top 3 Visual Showcase */}
          {pagination.page === 1 && topThree.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-end mb-24 px-4 max-w-5xl mx-auto">
              {/* Silver #2 */}
              {topThree[1] && (
                <div className="order-2 md:order-1 flex flex-col items-center animate-slide-up group" style={{ animationDelay: '0.1s' }}>
                  <div className="relative mb-6">
                    <div className="w-28 h-28 rounded-3xl bg-gradient-to-br from-slate-400 to-slate-600 p-1 group-hover:scale-105 transition-transform duration-500 shadow-glow-white">
                       <div className="w-full h-full rounded-[1.3rem] bg-dark-800 flex items-center justify-center font-black text-4xl text-slate-400">
                          {topThree[1].full_name[0]}
                       </div>
                    </div>
                    <div className="absolute -top-3 -right-3 bg-slate-400 text-dark-900 w-10 h-10 rounded-xl flex items-center justify-center font-black rotate-12 group-hover:rotate-0 transition-transform">2nd</div>
                  </div>
                  <div className="text-center space-y-2 mt-4 px-2">
                    <h3 className="text-lg font-black uppercase tracking-tight leading-tight text-white max-w-full break-words">{topThree[1].full_name}</h3>
                    <div className="flex items-center justify-center gap-2">
                       <span className="text-[10px] bg-dark-800 px-2 py-0.5 rounded-md border border-dark-700 text-dark-400 font-black">'{topThree[1].batch_year % 100}</span>
                       <span className="text-[10px] bg-primary-600/20 text-primary-400 px-2 py-0.5 rounded-md font-black">{DEPT_MAP[topThree[1].dept_id]}</span>
                    </div>
                    <p className="text-2xl font-black text-white pt-2">{topThree[1].total_score} <span className="text-[10px] text-dark-500 uppercase">pts</span></p>
                  </div>
                </div>
              )}

              {/* Gold #1 */}
              {topThree[0] && (
                <div className="order-1 md:order-2 flex flex-col items-center animate-slide-up z-10 -mb-4 group">
                  <div className="relative mb-8 transform scale-125">
                     <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-20 h-20 bg-yellow-500/20 blur-3xl rounded-full"></div>
                     <div className="w-32 h-32 rounded-[2rem] bg-gradient-to-br from-yellow-400 to-yellow-600 p-1.5 shadow-glow-yellow group-hover:scale-105 transition-transform duration-700">
                        <div className="w-full h-full rounded-[1.6rem] bg-dark-900 flex items-center justify-center font-black text-6xl text-yellow-500">
                           {topThree[0].full_name[0]}
                        </div>
                     </div>
                     <div className="absolute -top-5 -right-5 bg-yellow-500 text-dark-900 w-12 h-12 rounded-2xl flex items-center justify-center font-black rotate-12 group-hover:rotate-0 transition-transform text-xl shadow-xl">🏆</div>
                  </div>
                  <div className="text-center space-y-2 mt-6 px-4 scale-110">
                    <h3 className="text-2xl font-black uppercase tracking-tighter leading-tight text-white drop-shadow-xl max-w-full break-words">{topThree[0].full_name}</h3>
                    <div className="flex items-center justify-center gap-3">
                       <span className="text-xs bg-dark-800 px-3 py-1 rounded-lg border border-dark-700 text-dark-400 font-black">'{topThree[0].batch_year % 100}</span>
                       <span className="text-xs bg-yellow-500/20 text-yellow-500 px-3 py-1 rounded-lg font-black">{DEPT_MAP[topThree[0].dept_id]}</span>
                    </div>
                    <p className="text-4xl font-black text-white pt-3">{topThree[0].total_score} <span className="text-xs text-dark-500 uppercase">pts</span></p>
                  </div>
                </div>
              )}

              {/* Bronze #3 */}
              {topThree[2] && (
                <div className="order-3 md:order-3 flex flex-col items-center animate-slide-up group" style={{ animationDelay: '0.2s' }}>
                  <div className="relative mb-6">
                    <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-amber-600 to-amber-800 p-1 group-hover:scale-105 transition-transform duration-500 shadow-glow-amber">
                       <div className="w-full h-full rounded-[1.3rem] bg-dark-800 flex items-center justify-center font-black text-4xl text-amber-600">
                          {topThree[2].full_name[0]}
                       </div>
                    </div>
                    <div className="absolute -top-2 -right-2 bg-amber-700 text-white w-8 h-8 rounded-xl flex items-center justify-center font-black -rotate-12 group-hover:rotate-0 transition-transform text-xs">3rd</div>
                  </div>
                  <div className="text-center space-y-2 mt-4 px-2">
                    <h3 className="text-md font-black uppercase tracking-tight leading-tight text-white max-w-full break-words">{topThree[2].full_name}</h3>
                    <div className="flex items-center justify-center gap-2">
                       <span className="text-[10px] bg-dark-800 px-2 py-0.5 rounded-md border border-dark-700 text-dark-400 font-black">'{topThree[2].batch_year % 100}</span>
                       <span className="text-[10px] bg-amber-600/20 text-amber-500 px-2 py-0.5 rounded-md font-black">{DEPT_MAP[topThree[2].dept_id]}</span>
                    </div>
                    <p className="text-xl font-black text-white pt-2">{topThree[2].total_score} <span className="text-[10px] text-dark-500 uppercase">pts</span></p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Detailed Leaderboard Table */}
          <div className="bg-dark-800/20 rounded-[3.5rem] border border-dark-700 overflow-hidden backdrop-blur-3xl shadow-2xl">
            <div className="grid grid-cols-12 px-10 py-6 bg-dark-800/40 border-b border-dark-700 text-[11px] font-black uppercase tracking-[0.2em] text-dark-500">
              <div className="col-span-1">Rank</div>
              <div className="col-span-5 px-4">Student Profile</div>
              <div className="col-span-1 px-4 text-center">Batch</div>
              <div className="col-span-1 px-4 text-center">Dept</div>
              <div className="col-span-2 px-4 text-center">Challenges</div>
              <div className="col-span-2 px-4 text-right">Momentum / Score</div>
            </div>

            <div className="divide-y divide-dark-700/50">
              {(pagination.page === 1 ? others : students).map((s, idx) => {
                const actualIdx = (pagination.page === 1 ? idx + 3 : idx);
                const absoluteRank = actualIdx + 1 + (pagination.page - 1) * pagination.limit;
                
                return (
                  <div key={s.user_id} className="grid grid-cols-12 items-center px-10 py-6 hover:bg-white/5 transition-all group">
                    <div className="col-span-1">
                       <span className={`text-xl font-black italic ${absoluteRank <= 10 ? 'text-white' : 'text-dark-500'}`}>
                         {absoluteRank < 10 ? `0${absoluteRank}` : absoluteRank}
                       </span>
                    </div>

                    <div className="col-span-5 px-4 flex items-center gap-5">
                       <div className="w-12 h-12 rounded-2xl bg-dark-800 border border-dark-700 flex items-center justify-center font-black text-lg text-dark-300 group-hover:border-primary-500/50 group-hover:text-primary-500 transition-all">
                          {s.full_name[0]}
                       </div>
                       <div>
                          <h4 className="font-black text-white hover:text-primary-400 cursor-pointer uppercase transition-all tracking-tighter text-lg leading-tight">{s.full_name}</h4>
                          <p className="text-[10px] font-mono font-bold text-dark-500 mt-1">{s.reg_no}</p>
                       </div>
                    </div>

                    <div className="col-span-1 px-4 text-center">
                        <span className="text-dark-200 font-black text-sm">{s.batch_year}</span>
                    </div>

                    <div className="col-span-1 px-4 text-center">
                        <span className={`px-3 py-1 rounded-lg text-[10px] font-black border ${
                           s.dept_id === 1 ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                           s.dept_id === 2 ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' :
                           'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        }`}>
                          {DEPT_MAP[s.dept_id] || "GNR"}
                        </span>
                    </div>

                    <div className="col-span-2 px-4 text-center">
                        <div className="flex flex-col items-center">
                           <span className="text-lg font-black text-white">{s.programs_solved}</span>
                           <span className="text-[8px] font-black text-dark-500 uppercase tracking-widest">Solved</span>
                        </div>
                    </div>

                    <div className="col-span-2 px-4 text-right">
                       <div className="flex flex-col items-end">
                          <span className="text-2xl font-black text-white tracking-widest leading-none">{s.total_score}</span>
                          <span className="text-[8px] font-black text-dark-500 uppercase tracking-widest mt-1">Total Pts</span>
                       </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <Pagination 
            pagination={pagination} 
            onPageChange={handlePageChange} 
          />
        </>
      )}
    </div>
  );
}