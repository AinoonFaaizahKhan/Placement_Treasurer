import { useEffect, useState, useCallback } from "react";
import axiosInstance from "../api/axiosInstance";
import Spinner from "../components/common/Spinner";

export default function Selections() {
  const [selections, setSelections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [batch, setBatch] = useState(new Date().getFullYear());

  const fetchSelections = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      // Since it's an admin route in my implementation, I might need to make it public if students should see it.
      // But the user said "selection page", usually it's for everyone.
      // Let's assume we want a public or shared one.
      const res = await axiosInstance.get(`/admin/drives/selections`, {
        params: { batch_year: batch }
      });

      if (res.data.status === "success") {
        setSelections(res.data.data || []);
      }
    } catch (err) {
      setError("Failed to load selections data");
    } finally {
      setLoading(false);
    }
  }, [batch]);

  useEffect(() => {
    fetchSelections();
  }, [fetchSelections]);

  return (
    <div className="max-w-screen-xl mx-auto px-4 py-10 animate-fade-in text-white">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-black mb-2">
          Placed{' '}
          <span className="text-primary-500">Students</span>
        </h1>
        <p className="text-dark-400 font-medium">Celebrating our students' recruitment success</p>
      </div>

      <div className="flex justify-center mb-10">
        <div className="flex items-center gap-4 bg-dark-800/80 p-1.5 rounded-2xl border border-dark-700 backdrop-blur-md">
          {[2022, 2023, 2024, 2025].map((y) => (
            <button
              key={y}
              onClick={() => setBatch(y)}
              className={`px-6 py-2.5 rounded-xl font-bold transition-all duration-300 ${
                batch === y 
                  ? "bg-primary-600 text-white shadow-glow-blue" 
                  : "text-dark-400 hover:text-white hover:bg-dark-700"
              }`}
            >
              Class of {y}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Spinner size="lg" />
          <p className="mt-4 text-dark-400">Loading placement records...</p>
        </div>
      ) : error ? (
        <div className="text-center py-20">
          <p className="text-rose-400 mb-4">{error}</p>
          <button onClick={fetchSelections} className="bg-dark-800 px-6 py-2 rounded-lg border border-dark-700">Retry</button>
        </div>
      ) : selections.length === 0 ? (
        <div className="text-center py-20 bg-dark-800/20 rounded-3xl border border-dashed border-dark-700">
          <div className="text-5xl mb-4">🎓</div>
          <p className="text-dark-400">No selection records found for the Year {batch}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {selections.map((s, idx) => (
            <div 
              key={`${s.email}-${idx}`}
              className="group bg-dark-800/40 border border-dark-700 rounded-3xl p-6 hover:border-primary-500/50 hover:bg-dark-800/60 transition-all duration-500 relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary-600/5 blur-3xl rounded-full -mr-16 -mt-16 group-hover:bg-primary-600/10 transition-all"></div>
              
              <div className="flex items-start justify-between mb-6">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-dark-700 to-dark-800 border border-dark-600 flex items-center justify-center overflow-hidden">
                  {s.logo_url ? (
                    <img src={s.logo_url} alt={s.company_name} className="w-10 h-10 object-contain" />
                  ) : (
                    <span className="text-2xl font-black text-primary-500">{s.company_name[0]}</span>
                  )}
                </div>
                <div className="text-right">
                  <div className="text-emerald-400 font-black text-lg leading-tight">{s.ctc_package}</div>
                  <div className="text-[10px] text-dark-500 font-bold uppercase tracking-widest mt-1">Package</div>
                </div>
              </div>

              <div className="space-y-1 mb-6">
                <h3 className="text-xl font-bold uppercase tracking-tight truncate">{s.full_name}</h3>
                <p className="text-primary-400 text-xs font-mono font-bold">{s.reg_no}</p>
              </div>

              <div className="pt-4 border-t border-dark-700/50 flex items-center justify-between">
                <div className="text-dark-400 text-sm font-medium">
                  {s.company_name}
                </div>
                {s.feedback_pdf_url && (
                  <a 
                    href={s.feedback_pdf_url} 
                    target="_blank" 
                    rel="noreferrer"
                    className="w-10 h-10 rounded-xl bg-dark-700 flex items-center justify-center hover:bg-primary-600 hover:text-white transition-all text-dark-400"
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
