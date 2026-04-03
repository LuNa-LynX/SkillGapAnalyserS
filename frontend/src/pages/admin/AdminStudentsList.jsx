import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { Search, Filter, ChevronRight } from 'lucide-react';

export default function AdminStudentsList() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const { data } = await axios.get('/admin/students');
      setStudents(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = students.filter(s => {
    if (filter !== 'All' && s.status !== filter) return false;
    if (searchTerm) {
      const lower = searchTerm.toLowerCase();
      return s.name.toLowerCase().includes(lower) || 
             s.email.toLowerCase().includes(lower) ||
             s.target_role.toLowerCase().includes(lower);
    }
    return true;
  });

  if (loading) return <div className="text-center py-20 animate-pulse text-indigo-400">Loading Student Database...</div>;

  return (
    <div className="animate-in fade-in duration-500 max-w-7xl mx-auto">
      <header className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-black text-white">Student Management</h1>
          <p className="text-slate-400 mt-1">Search, filter, and analyze placement readiness</p>
        </div>
        
        {/* Actions */}
        <div className="flex gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
            <input 
              type="text" 
              placeholder="Search by name, email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl outline-none focus:border-indigo-500 text-sm w-64 transition-all"
            />
          </div>
          <div className="flex border border-slate-800 bg-slate-900 rounded-xl overflow-hidden p-1">
            {['All', 'Placement Ready', 'At Risk', 'Needs Training', 'Inactive'].map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${filter === f ? 'bg-indigo-500 text-white' : 'text-slate-400 hover:text-white'}`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Data Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-950/50 text-slate-400 text-xs uppercase tracking-wider font-bold">
              <th className="p-4 pl-6 border-b border-slate-800">Student Name</th>
              <th className="p-4 border-b border-slate-800">Target Role</th>
              <th className="p-4 border-b border-slate-800">ATS Score</th>
              <th className="p-4 border-b border-slate-800">Status</th>
              <th className="p-4 pr-6 text-right border-b border-slate-800">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/50">
            {filtered.length === 0 && (
              <tr>
                <td colSpan="5" className="p-8 text-center text-slate-500 font-medium">No students match your search/filters.</td>
              </tr>
            )}
            {filtered.map(s => (
              <tr key={s.id} className="hover:bg-slate-800/20 transition-colors group">
                <td className="p-4 pl-6">
                  <div className="font-bold text-white mb-0.5">{s.name}</div>
                  <div className="text-xs text-slate-500">{s.email}</div>
                </td>
                <td className="p-4">
                  <span className="bg-slate-800 px-3 py-1 rounded-lg text-xs font-semibold border border-slate-700">{s.target_role}</span>
                </td>
                <td className="p-4">
                  <div className={`font-black text-lg ${s.resume_score >= 70 ? 'text-emerald-400' : s.resume_score > 40 ? 'text-amber-400' : 'text-red-400'}`}>
                    {s.resume_score ? `${s.resume_score}/100` : '--'}
                  </div>
                </td>
                <td className="p-4">
                  <div className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-xl border
                    ${s.status === 'Placement Ready' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 
                      s.status === 'At Risk' ? 'bg-red-500/10 text-red-400 border-red-500/20' : 
                      s.status === 'Needs Training' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 
                      'bg-slate-800 text-slate-400 border-slate-700'}`}>
                    {s.status}
                  </div>
                </td>
                <td className="p-4 pr-6 text-right">
                  <Link 
                    to={`/admin/student/${s.id}`}
                    className="inline-flex items-center gap-1 bg-indigo-500 hover:bg-indigo-600 active:scale-95 text-white px-4 py-2 text-sm font-bold rounded-xl shadow-lg shadow-indigo-500/20 transition-all opacity-0 group-hover:opacity-100"
                  >
                    View Details <ChevronRight size={16} />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
