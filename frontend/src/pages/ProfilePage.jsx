import { useEffect, useState } from "react";
import axiosInstance from "../api/axiosInstance.js";
import DifficultyStats from "./DifficultyStats.jsx";
import ActivityHeatmap from "./ActivityHeatmap.jsx";
import StreakCard from "./StreakCard.jsx";
import { Link } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";

const ROLE_DISPLAY = {
  student: 'Student',
  staff: 'Staff Member',
  dept_head: 'Head of Department',
  admin: 'System Administrator'
};

export default function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [recentSolves, setRecentSolves] = useState([]);
  const { medals } = useAuth();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axiosInstance.get("/profile/me");
        setProfile(res.data.data.profile);
        setRecentSolves(res.data.data.recent_solves);
      } catch (err) {
        console.error(err);
      }
    };
    fetchProfile();
  }, []);

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center text-zinc-400 font-bold uppercase tracking-widest animate-pulse">
        Initializing Profile Securely...
      </div>
    );
  }

  const isStudent = profile.role === 'student';
  const solved = profile.programs_solved || 0;

  let level = "Beginner";
  if (solved >= 50) level = "Intermediate";
  if (solved >= 150) level = "Advanced";

  return (
    <div className="min-h-screen bg-[#05060f] text-white selection:bg-primary-500/30">
      {/* Dynamic Grid Background */}
      <div className="fixed inset-0 bg-[linear-gradient(#1f1f1f_1px,transparent_1px),linear-gradient(90deg,#1f1f1f_1px,transparent_1px)] bg-[size:50px_50px] opacity-10 pointer-events-none"></div>
      
      {/* Radial Glow */}
      <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary-600/10 blur-[120px] rounded-full pointer-events-none"></div>

      <div className="relative max-w-7xl mx-auto px-6 py-16">
        
        {/* ── PROFILE HEADER ── */}
        <div className="flex flex-col md:flex-row items-center gap-10 mb-16 animate-slide-up">
          <div className="relative group">
             <div className="absolute inset-0 bg-primary-500 rounded-full blur-[30px] opacity-20 group-hover:opacity-40 transition-opacity"></div>
             <div className="relative w-32 h-32 rounded-full border-2 border-primary-500/30 bg-dark-900 flex items-center justify-center text-5xl font-black text-white shadow-2xl overflow-hidden">
                {profile.full_name?.charAt(0)}
                <div className="absolute inset-0 bg-gradient-to-tr from-primary-600/20 to-transparent"></div>
             </div>
             <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-emerald-500 border-4 border-dark-950 rounded-full shadow-lg"></div>
          </div>

          <div className="text-center md:text-left">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mb-3">
               <h1 className="text-4xl font-black tracking-tight text-white">{profile.full_name}</h1>
               <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border
                ${profile.role === 'admin' ? 'bg-rose-500/10 border-rose-500/30 text-rose-400' :
                  profile.role === 'dept_head' ? 'bg-purple-500/10 border-purple-500/30 text-purple-400' :
                  profile.role === 'staff' ? 'bg-amber-500/10 border-amber-500/30 text-amber-400' :
                  'bg-primary-500/10 border-primary-500/30 text-primary-400'}`}>
                {ROLE_DISPLAY[profile.role]}
               </span>
            </div>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-6 text-sm font-bold text-dark-400">
              <span className="flex items-center gap-2 hover:text-white transition-colors">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                {profile.email}
              </span>
              {(profile.reg_no || profile.employee_code) && (
                <span className="flex items-center gap-2 bg-dark-800 px-3 py-1 rounded-xl text-primary-400 border border-dark-700">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm5 3a2 2 0 100-4 2 2 0 000 4z" /></svg>
                  {profile.reg_no || profile.employee_code}
                </span>
              )}
              {profile.dept_code && (
                <span className="flex items-center gap-2 text-dark-300">
                   <span className="w-1.5 h-1.5 rounded-full bg-primary-500"></span>
                   {profile.dept_name} ({profile.dept_code})
                </span>
              )}
            </div>
          </div>
        </div>

        {/* ── ROLE SPECIFIC DISPLAY ── */}
        {isStudent ? (
          <>
            {/* STATS GRID */}
            <div className="grid md:grid-cols-3 gap-8 mb-12">
              <StatCard label="Programs Solved" value={profile.programs_solved} icon={<svg className="w-6 h-6 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>} />
              <StatCard label="Total Score" value={profile.total_score} icon={<svg className="w-6 h-6 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>} />
              <StatCard label="Global Rank" value={profile.global_rank ? `#${profile.global_rank}` : "N/A"} icon={<svg className="w-6 h-6 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1" /></svg>} />

            </div>

            {/* PROGRESS & STREAK */}
            <div className="grid lg:grid-cols-2 gap-10 mb-12">
              <StreakCard />
              <div className="bg-dark-900/50 border border-dark-800 rounded-[2rem] p-8 backdrop-blur-md">
                <div className="flex justify-between items-center mb-10">
                  <div>
                    <p className="text-dark-500 text-[10px] font-black uppercase tracking-[0.2em] mb-1">Current Standing</p>
                    <h2 className="text-4xl font-black text-white">{level}</h2>
                  </div>
                  <div className="text-right">
                    <p className="text-dark-500 text-[10px] font-black uppercase tracking-[0.2em] mb-1">Platform Goal</p>
                    <p className="text-sm font-bold text-primary-400">150 Programs</p>
                  </div>
                </div>

                <div className="space-y-3">
                   <div className="flex justify-between text-xs font-black uppercase text-dark-500">
                     <span>{solved} / 150 Solved</span>
                     <span>{Math.round((solved / 150) * 100)}% Complete</span>
                   </div>
                   <div className="w-full bg-dark-800 rounded-2xl h-4 p-1 overflow-hidden border border-dark-700">
                      <div className="h-full bg-gradient-to-r from-primary-600 to-accent-600 rounded-xl transition-all duration-1000" style={{ width: `${Math.min((solved / 150) * 100, 100)}%` }}></div>
                   </div>
                </div>
              </div>
            </div>

            {/* ACTIVITY MAP */}
            <div className="mb-12 bg-dark-900/40 p-8 border border-dark-800 rounded-[2rem]">
              <h3 className="text-sm font-black uppercase tracking-widest text-dark-500 mb-8 ml-2">Submissions Activity</h3>
              <ActivityHeatmap />
            </div>

            {/* DETAIL MATRICES */}
            <div className="grid lg:grid-cols-3 gap-10">
              <DifficultyStats />
              <div className="lg:col-span-2 bg-dark-900/50 border border-dark-800 rounded-[2rem] p-8">
                <div className="flex justify-between items-center mb-10">
                   <h2 className="text-lg font-black uppercase tracking-tighter">Recent Technical Challenges</h2>
                   <Link to="/solved" className="text-[10px] font-black uppercase text-primary-500 hover:text-primary-400 transition-colors bg-primary-500/10 px-4 py-2 rounded-xl border border-primary-500/20">Expand View →</Link>
                </div>
                <div className="space-y-4">
                  {recentSolves.length === 0 ? (
                    <p className="text-center py-10 text-dark-500 font-bold italic text-sm">No recorded submissions yet.</p>
                  ) : recentSolves.map((p) => (
                    <div key={p.prog_id} className="flex justify-between items-center bg-dark-800/30 p-5 rounded-2xl border border-dark-700 hover:border-primary-500/30 transition-all group">
                      <div>
                        <p className="font-black text-white text-sm uppercase group-hover:text-primary-400 transition-colors">{p.title}</p>
                        <p className="text-[10px] text-dark-500 font-bold mt-1 uppercase">{new Date(p.solved_at).toLocaleDateString(undefined, { dateStyle: 'full' })}</p>
                      </div>
                      <span className={`px-4 py-1.5 text-[9px] font-black uppercase rounded-lg border shadow-lg ${
                          p.difficulty === "Easy" ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" :
                          p.difficulty === "Medium" ? "bg-amber-500/10 border-amber-500/20 text-amber-400" :
                          "bg-rose-500/10 border-rose-500/20 text-rose-400"
                        }`}>
                        {p.difficulty}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        ) : (
          /* NON-STUDENT PROFILE VIEW (Admin/Staff/Head) */
          <div className="grid lg:grid-cols-3 gap-10 animate-slide-up">
             <div className="lg:col-span-1 space-y-8">
                <div className="bg-dark-900/50 border border-dark-800 rounded-[2rem] p-8">
                   <h3 className="text-[10px] font-black uppercase tracking-widest text-primary-500 mb-6">Internal Meta</h3>
                   <div className="space-y-6">
                      <MetaField label="Access Tier" value={ROLE_DISPLAY[profile.role]} highlight />
                      <MetaField label="Institutional ID" value={profile.employee_code || "INTERNAL-01"} />
                      {profile.designation && <MetaField label="Official Title" value={profile.designation} />}
                      <MetaField label="Affiliation" value={profile.dept_name || "Central Administration"} />
                   </div>
                </div>
             </div>

             <div className="lg:col-span-2">
                <div className="bg-gradient-to-br from-primary-600/10 to-transparent border border-primary-500/20 rounded-[2.5rem] p-12 text-center">
                   <div className="w-20 h-20 bg-primary-600 rounded-3xl mx-auto flex items-center justify-center mb-8 shadow-glow-blue">
                      <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                   </div>
                   <h2 className="text-3xl font-black text-white mb-4 uppercase tracking-tighter">Identity Verified</h2>
                   <p className="text-dark-400 text-lg max-w-md mx-auto leading-relaxed">You are currently logged into the administrative subsystem. Your profile settings and permissions are managed by the institutional security gateway.</p>
                   <div className="mt-12 flex justify-center gap-4">
                      {profile.role === 'admin' && <Link to="/admin/settings" className="px-10 py-4 bg-primary-600 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-primary-500 shadow-glow-blue transition-all">Governance Hub</Link>}
                      <Link to="/" className="px-10 py-4 bg-dark-800 border border-dark-700 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-dark-700 transition-all text-dark-300">Dashboard</Link>
                   </div>
                </div>
             </div>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value, icon }) {
  return (
    <div className="bg-dark-900/50 border border-dark-800 rounded-[2rem] p-8 flex justify-between items-center group hover:bg-dark-800 transition-all cursor-default">
      <div>
        <p className="text-dark-500 text-[10px] font-black uppercase tracking-widest mb-1">{label}</p>
        <p className="text-3xl font-black text-white tracking-tighter">{value}</p>
      </div>
      <div className="w-14 h-14 bg-dark-950 rounded-2xl border border-dark-800 flex items-center justify-center group-hover:scale-110 transition-transform">
        {icon || <div className="w-6 h-6 bg-dark-800 rounded-lg"></div>}
      </div>
    </div>
  );
}

function MetaField({ label, value, highlight }) {
  return (
    <div>
       <p className="text-dark-500 text-[10px] font-black uppercase mb-1.5 ml-1">{label}</p>
       <p className={`text-sm font-bold truncate ${highlight ? 'text-primary-400' : 'text-dark-200'}`}>{value}</p>
    </div>
  );
}