import { useState, useEffect, useCallback } from 'react';
import axiosInstance from '../../api/axiosInstance';
import Spinner from '../../components/common/Spinner';
import { toast } from 'react-hot-toast';

const ROLE_TABS = [
  { id: 'student', label: 'Students' },
  { id: 'staff',   label: 'Staffs' },
  { id: 'dept_head', label: 'Dept Heads' },
  { id: 'admin',   label: 'Admins' },
  { id: 'depts',   label: 'Departments' }
];

const INITIAL_FORM = {
  full_name: '',
  email: '',
  reg_no: '',
  batch_year: '',
  dept_code: '',
  employee_code: '',
  designation: '',
  dept_name: '',
  head_email: ''
};

export default function AdminSettingsPage() {
  const [activeTab, setActiveTab] = useState('student');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ batch: 'All', dept: 'All' });
  const [availableBatches, setAvailableBatches] = useState([]);
  const [availableDepts, setAvailableDepts] = useState([]);
  
  // Modals
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('create'); // create, edit, bulk
  const [formCategory, setFormCategory] = useState('student'); // student, staff, depts, etc.
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [bulkText, setBulkText] = useState('');

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get('/admin/settings/users', {
        params: {
          role: activeTab,
          batch: filters.batch === 'All' ? undefined : filters.batch,
          dept: filters.dept === 'All' ? undefined : filters.dept,
          search: search || undefined
        }
      });
      setItems(res.data.data);
    } catch (err) {
      toast.error("Failed to fetch records");
    } finally {
      setLoading(false);
    }
  }, [activeTab, filters, search]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    const fetchMeta = async () => {
      try {
        const res = await axiosInstance.get('/leaderboard');
        setAvailableBatches(res.data.availableBatches || []);
        const deptRes = await axiosInstance.get('/admin/settings/users', { params: { role: 'depts' } });
        setAvailableDepts(deptRes.data.data.map(d => d.dept_code));
      } catch (err) {}
    };
    fetchMeta();
  }, []);

  const handleOpenCreate = () => {
    setModalType('create');
    setFormCategory(activeTab === 'dept_head' ? 'depts' : activeTab);
    setFormData(INITIAL_FORM);
    setShowModal(true);
  };

  const handleOpenEdit = (item) => {
    setModalType('edit');
    setFormCategory(activeTab);
    setFormData({
      ...INITIAL_FORM,
      ...item,
      user_id: item.user_id 
    });
    setShowModal(true);
  };

  const handleOpenBulk = () => {
    setModalType('bulk');
    setFormCategory(activeTab);
    setBulkText('');
    setShowModal(true);
  };

  const handleDelete = async (email) => {
    if (!window.confirm(`Delete ${email}?`)) return;
    try {
      await axiosInstance.delete('/admin/settings/users', { data: { email } });
      toast.success("Deleted successfully");
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Action failed");
    }
  };

  const handleBulkDelete = async () => {
    if (filters.batch === 'All' || filters.dept === 'All') {
      return toast.error("Select Batch & Dept for bulk deletion");
    }
    if (!window.confirm(`WIPE ALL STUDENTS in ${filters.dept} ${filters.batch}?`)) return;
    try {
      await axiosInstance.delete('/admin/settings/users', { data: { bulk: true, batch: filters.batch, dept_code: filters.dept } });
      toast.success("Bulk wipe complete");
      fetchData();
    } catch (err) {
      toast.error("Bulk wipe failed");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (modalType === 'create') {
        if (formCategory === 'depts') {
          await axiosInstance.post('/admin/settings/depts', formData);
          toast.success(`Department and Head Created!`);
        } else {
          await axiosInstance.post('/admin/settings/users', { ...formData, role: formCategory });
          toast.success(`${formCategory} created!`);
        }
      } else if (modalType === 'edit') {
        await axiosInstance.put(`/admin/settings/users/${formData.user_id}`, { ...formData, role: activeTab });
        toast.success(`${activeTab} updated!`);
      } else if (modalType === 'bulk') {
        const lines = bulkText.trim().split('\n');
        const users = lines.map(line => {
          const parts = line.split(',').map(p => p.trim());
          if (activeTab === 'student') {
            return { full_name: parts[0], email: parts[1], reg_no: parts[2], batch_year: parts[3], dept_code: parts[4] };
          } else {
            return { full_name: parts[0], email: parts[1], employee_code: parts[2], designation: parts[3], dept_code: parts[4] };
          }
        });
        await axiosInstance.post('/admin/settings/users', { role: activeTab, bulk: true, users });
        toast.success(`Bulk import initiated`);
      }
      setShowModal(false);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Submission failed");
    }
  };

  return (
    <div className="max-w-[1600px] mx-auto px-6 py-10 text-white min-h-screen">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div>
          <h1 className="text-4xl font-black tracking-tighter mb-2">Admin <span className="text-primary-500">Settings</span></h1>
          <p className="text-dark-400 font-bold uppercase text-[10px] tracking-[0.25em]">Central Governance Terminal</p>
        </div>
        <div className="flex items-center gap-3">
          {activeTab !== 'depts' && activeTab !== 'admin' && activeTab !== 'dept_head' && (
            <button onClick={handleOpenBulk} className="px-6 py-3 bg-dark-800 border border-dark-700 rounded-2xl font-black text-xs uppercase hover:bg-dark-700 text-dark-300">Bulk Import</button>
          )}
          {activeTab !== 'depts' && activeTab !== 'admin' && (
            <button onClick={handleOpenCreate} className="px-8 py-3 bg-primary-600 rounded-2xl font-black text-xs uppercase shadow-glow-blue hover:bg-primary-500 transition-all">
               {activeTab === 'dept_head' ? 'Create Dept' : `New ${activeTab}`}
            </button>
          )}
        </div>
      </div>

      <div className="bg-dark-900 border border-dark-800 rounded-[2.5rem] overflow-hidden backdrop-blur-xl shadow-2xl">
        <div className="flex items-center gap-2 p-3 bg-dark-800/40 border-b border-dark-800 overflow-x-auto">
          {ROLE_TABS.map(tab => (
            <button key={tab.id} onClick={() => { setActiveTab(tab.id); setSearch(''); }} className={`px-6 py-3 rounded-xl font-black text-xs uppercase transition-all whitespace-nowrap ${activeTab === tab.id ? 'bg-primary-600 text-white shadow-lg' : 'text-dark-400 hover:text-white hover:bg-dark-800'}`}>{tab.label}</button>
          ))}
        </div>

        <div className="p-6 border-b border-dark-800 flex flex-wrap items-center gap-4">
          <div className="relative flex-1 min-w-[300px]">
            <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            <input type="text" placeholder="Search by name or identifier..." className="w-full bg-dark-950 border border-dark-800 rounded-2xl pl-12 pr-4 py-3 text-sm focus:ring-2 focus:ring-primary-500 outline-none" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>

          {(activeTab === 'student' || activeTab === 'staff') && (
            <div className="flex items-center gap-3">
              {activeTab === 'student' && (
                <select className="bg-dark-950 border border-dark-800 rounded-2xl px-4 py-3 text-sm font-bold text-dark-300 outline-none" value={filters.batch} onChange={(e) => setFilters({...filters, batch: e.target.value})}>
                  <option value="All">All Batches</option>
                  {availableBatches.map(b => <option key={b} value={b}>{b}</option>)}
                </select>
              )}
              <select className="bg-dark-950 border border-dark-800 rounded-2xl px-4 py-3 text-sm font-bold text-dark-300 outline-none" value={filters.dept} onChange={(e) => setFilters({...filters, dept: e.target.value})}>
                <option value="All">All Departments</option>
                {availableDepts.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
          )}
          {activeTab === 'student' && <button onClick={handleBulkDelete} className="px-4 py-3 bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded-2xl text-[10px] font-black uppercase hover:bg-rose-500 hover:text-white transition-all ml-auto">Bulk Delete</button>}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-dark-800/20 text-[10px] font-black uppercase tracking-widest text-dark-500 border-b border-dark-800">
                <th className="px-8 py-5">UID</th>
                <th className="px-8 py-5">Identity / Meta</th>
                <th className="px-8 py-5">Reference</th>
                {activeTab === 'student' && <><th className="px-8 py-5 text-center">Batch</th><th className="px-8 py-5 text-center">RegNo</th><th className="px-8 py-5 text-center">Dept</th></>}
                {activeTab === 'staff' && <><th className="px-8 py-5 text-center">Code</th><th className="px-8 py-5 text-center">Designation</th><th className="px-8 py-5 text-center">Dept</th></>}
                {activeTab === 'dept_head' && <th className="px-8 py-5 text-center">Dept</th>}
                <th className="px-8 py-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-800">
              {loading ? (
                <tr><td colSpan="10" className="py-20 text-center"><Spinner size="lg" /></td></tr>
              ) : items.length === 0 ? (
                <tr><td colSpan="10" className="py-20 text-center text-dark-500 font-black uppercase text-xs">No records available</td></tr>
              ) : items.map(item => (
                <tr key={activeTab === 'depts' ? item.dept_id : item.user_id} className="hover:bg-white/[0.02] transition-colors group">
                  <td className="px-8 py-6 font-mono text-dark-500 text-xs">#{activeTab === 'depts' ? item.dept_id : item.user_id}</td>
                  <td className="px-8 py-6">
                    <p className="font-black text-white uppercase truncate max-w-[220px]">{activeTab === 'depts' ? item.dept_name : item.full_name}</p>
                    <span className="text-[10px] bg-dark-800 text-dark-500 px-2 py-0.5 rounded-md mt-1 inline-block font-black uppercase">{activeTab === 'depts' ? 'Department' : item.role}</span>
                  </td>
                  <td className="px-8 py-6 text-dark-400 text-sm font-medium">{activeTab === 'depts' ? item.dept_code : item.email}</td>
                  
                  {activeTab === 'student' && (
                    <>
                      <td className="px-8 py-6 text-center font-bold text-dark-200">{item.batch_year}</td>
                      <td className="px-8 py-6 text-center text-dark-400 font-mono text-xs">{item.reg_no}</td>
                      <td className="px-8 py-6 text-center"><span className="bg-primary-500/10 text-primary-400 border border-primary-500/20 px-3 py-1 rounded-lg text-[10px] font-black">{item.dept_code}</span></td>
                    </>
                  )}
                  {activeTab === 'staff' && (
                    <>
                      <td className="px-8 py-6 text-center text-dark-400 font-mono text-xs">{item.employee_code}</td>
                      <td className="px-8 py-6 text-center text-dark-300 text-xs font-bold">{item.designation}</td>
                      <td className="px-8 py-6 text-center"><span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 px-3 py-1 rounded-lg text-[10px] font-black">{item.dept_code}</span></td>
                    </>
                  )}
                  {activeTab === 'dept_head' && <td className="px-8 py-6 text-center text-purple-400 font-black text-xs">{item.dept_code}</td>}
                  {activeTab === 'depts' && <td className="px-8 py-6 text-right font-black text-xs text-primary-400">{item.head_name || "N/A"} <p className="text-[8px] text-dark-500">{item.head_email}</p></td>}

                  <td className="px-8 py-6 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      {(activeTab === 'student' || activeTab === 'staff') && (
                        <button onClick={() => handleOpenEdit(item)} className="p-2.5 bg-dark-800 text-primary-400 hover:bg-primary-500 hover:text-white rounded-xl transition-all border border-dark-700">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                        </button>
                      )}
                      {(activeTab !== 'admin' && activeTab !== 'dept_head' && activeTab !== 'depts') && (
                        <button onClick={() => handleDelete(item.email)} className="p-2.5 bg-dark-800 text-rose-500 hover:bg-rose-500 hover:text-white rounded-xl transition-all border border-dark-700">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 backdrop-blur-md bg-dark-950/80">
          <div className="w-full max-w-2xl bg-dark-900 border border-dark-800 rounded-[2.5rem] p-10 relative shadow-2xl max-h-[90vh] overflow-y-auto font-outfit">
            <button onClick={() => setShowModal(false)} className="absolute top-8 right-8 text-dark-500 hover:text-white transition-colors" ><svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg></button>
            <h2 className="text-2xl font-black mb-1 uppercase tracking-tighter">{modalType} {formCategory}</h2>
            <p className="text-dark-500 text-[11px] font-bold uppercase mb-8 tracking-widest">Administrative Management Hub</p>
            
            <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-5">
              {modalType === 'bulk' ? (
                <div className="col-span-2 space-y-4">
                  <div className="bg-primary-500/5 border border-primary-500/10 p-6 rounded-3xl">
                    <p className="text-xs font-black text-primary-400 uppercase tracking-widest mb-2">CSV Format Definition:</p>
                    <p className="text-[10px] text-dark-500 font-mono">
                      {activeTab === 'student' 
                        ? "full_name, email, reg_no, batch_year, dept_code" 
                        : "full_name, email, employee_code, designation, dept_code"}
                    </p>
                  </div>
                  <textarea 
                    required
                    className="w-full h-48 bg-dark-800 border border-dark-700 rounded-2xl p-5 text-xs font-mono outline-none focus:ring-2 focus:ring-primary-500 text-white" 
                    placeholder="Paste CSV rows here..." 
                    value={bulkText}
                    onChange={(e) => setBulkText(e.target.value)}
                  />
                </div>
              ) : formCategory === 'depts' ? (
                <>
                  <div className="col-span-2">
                    <label className="text-[10px] font-black uppercase text-dark-500 tracking-widest ml-4 mb-2 block">Dept Name</label>
                    <input required className="w-full bg-dark-800 border border-dark-700 rounded-2xl px-5 py-4 text-sm" value={formData.dept_name} onChange={e => setFormData({...formData, dept_name: e.target.value})} placeholder="e.g. Mechanical Engineering" />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase text-dark-500 tracking-widest ml-4 mb-2 block">Dept Code</label>
                    <input required className="w-full bg-dark-800 border border-dark-700 rounded-2xl px-5 py-4 text-sm" value={formData.dept_code} onChange={e => setFormData({...formData, dept_code: e.target.value})} placeholder="MECH" />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase text-dark-500 tracking-widest ml-4 mb-2 block">Head User Email</label>
                    <input required className="w-full bg-dark-800 border border-dark-700 rounded-2xl px-5 py-4 text-sm" value={formData.head_email} onChange={e => setFormData({...formData, head_email: e.target.value})} placeholder="head@nec.edu.in" />
                  </div>
                </>
              ) : (
                <>
                  <div className="col-span-2">
                    <label className="text-[10px] font-black uppercase text-dark-500 tracking-widest ml-4 mb-2 block">Full Name</label>
                    <input required className="w-full bg-dark-800 border border-dark-700 rounded-2xl px-5 py-4 text-sm" value={formData.full_name} onChange={e => setFormData({...formData, full_name: e.target.value})} />
                  </div>
                  <div className={modalType === 'edit' ? 'col-span-2' : ''}>
                    <label className="text-[10px] font-black uppercase text-dark-500 tracking-widest ml-4 mb-2 block">Email Address</label>
                    <input required className="w-full bg-dark-800 border border-dark-700 rounded-2xl px-5 py-4 text-sm" type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                  </div>
                  
                  {formCategory === 'student' && (
                    <>
                      <div><label className="text-[10px] font-black uppercase text-dark-500 tracking-widest ml-4 mb-2 block">Reg No</label><input required className="w-full bg-dark-800 border border-dark-700 rounded-2xl px-5 py-4 text-sm" value={formData.reg_no} onChange={e => setFormData({...formData, reg_no: e.target.value})} /></div>
                      <div><label className="text-[10px] font-black uppercase text-dark-500 tracking-widest ml-4 mb-2 block">Batch</label><input required className="w-full bg-dark-800 border border-dark-700 rounded-2xl px-5 py-4 text-sm" value={formData.batch_year} onChange={e => setFormData({...formData, batch_year: e.target.value})} /></div>
                    </>
                  )}

                  {formCategory === 'staff' && (
                    <>
                      <div><label className="text-[10px] font-black uppercase text-dark-500 tracking-widest ml-4 mb-2 block">Employee Code</label><input required className="w-full bg-dark-800 border border-dark-700 rounded-2xl px-5 py-4 text-sm" value={formData.employee_code} onChange={e => setFormData({...formData, employee_code: e.target.value})} /></div>
                      <div><label className="text-[10px] font-black uppercase text-dark-500 tracking-widest ml-4 mb-2 block">Designation</label><input required className="w-full bg-dark-800 border border-dark-700 rounded-2xl px-5 py-4 text-sm" value={formData.designation} onChange={e => setFormData({...formData, designation: e.target.value})} /></div>
                    </>
                  )}

                  {(formCategory === 'student' || formCategory === 'staff') && (
                    <div className="col-span-2">
                       <label className="text-[10px] font-black uppercase text-dark-500 tracking-widest ml-4 mb-2 block">Department</label>
                       <select 
                         required 
                         className="w-full bg-dark-800 border border-dark-700 rounded-2xl px-5 py-4 text-sm outline-none appearance-none"
                         value={formData.dept_code}
                         onChange={e => setFormData({...formData, dept_code: e.target.value})}
                       >
                         <option value="">Select Department</option>
                         {availableDepts.map(d => <option key={d} value={d}>{d}</option>)}
                       </select>
                    </div>
                  )}
                </>
              )}

              <div className="col-span-2 flex justify-end gap-4 mt-8 pt-6 border-t border-dark-800">
                <button type="button" onClick={() => setShowModal(false)} className="px-6 py-3 font-black text-xs text-dark-400 hover:text-white uppercase transition-all">Cancel</button>
                <button type="submit" className="px-8 py-3 bg-primary-600 rounded-2xl font-black text-xs text-white uppercase shadow-glow-blue hover:bg-primary-500 transition-all">
                  {modalType === 'bulk' ? 'Execute Import' : 'Finalize Action'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
