import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, User, Briefcase, FileText, CheckCircle, AlertTriangle, MessageSquare, Lightbulb, Zap, Download, BarChart } from 'lucide-react';

export default function AdminStudentDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDetail();
  }, [id]);

  const fetchDetail = async () => {
    try {
      const res = await axios.get(`/admin/student/${id}`);
      setData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="text-center py-20 text-indigo-400 font-bold animate-pulse">Running Deep Analysis...</div>;
  if (!data) return <div className="text-center py-20 text-red-400 font-bold">Student Profile Not Found.</div>;

  const { profile, metrics, risk_analysis, portfolio, admin_notes } = data;

  const getRiskColor = (level) => {
    if (level === 'High') return 'red';
    if (level === 'Medium') return 'amber';
    return 'emerald';
  };
  const color = getRiskColor(risk_analysis.risk_level);

  return (
    <div className="max-w-7xl mx-auto animate-in fade-in duration-500 pb-20">
      
      {/* ── Header ── */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Link to="/admin/students" className="w-10 h-10 bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-center hover:bg-slate-800 transition-colors">
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="text-3xl font-black text-white flex items-center gap-3">
              {profile.name}
              <span className={`text-xs font-bold px-3 py-1 rounded-xl uppercase tracking-wider
                bg-${color}-500/10 text-${color}-400 border border-${color}-500/30`}>
                {risk_analysis.status}
              </span>
            </h1>
            <p className="text-slate-400 text-sm mt-1">{profile.email} • Target: <span className="text-white font-semibold">{profile.target_role}</span></p>
          </div>
        </div>
        <button className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 px-4 py-2 border border-slate-700 rounded-xl font-bold text-sm transition-all focus:ring-2 focus:ring-indigo-500">
          <Download size={16}/> Export Full Report
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* ── Left Column: At Risk Explanation Engine ── */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Critical Risk Block - ONLY show if Medium or High risk */}
          {risk_analysis.risk_level !== 'Low' && (
            <div className={`bg-${color}-500/5 border-2 border-${color}-500/30 p-8 rounded-3xl shadow-xl shadow-${color}-500/5`}>
              <div className="flex items-center gap-3 mb-6">
                <AlertTriangle size={28} className={`text-${color}-500`} />
                <div>
                  <h2 className={`text-xl font-black text-${color}-400 uppercase tracking-wide`}>
                    {risk_analysis.risk_level} Risk Assessment
                  </h2>
                  <p className="text-sm text-slate-400 font-medium">Why is this student marked as {risk_analysis.status.toLowerCase()}?</p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Reasons List */}
                <div className="space-y-3">
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Identified Weaknesses & Gaps</h3>
                  {risk_analysis.reasons.map((r, i) => (
                    <div key={i} className="flex gap-3 bg-slate-950/50 p-4 rounded-xl border border-slate-800">
                      <div className="mt-0.5"><AlertTriangle size={16} className={r.severity === 'high' ? 'text-red-500' : 'text-amber-500'} /></div>
                      <div className="text-sm text-slate-200 font-medium leading-relaxed">{r.issue}</div>
                    </div>
                  ))}
                </div>

                {/* Actions List */}
                <div className="space-y-3">
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">AI Recommended Interventions</h3>
                  {risk_analysis.recommended_actions.map((act, i) => (
                    <div key={i} className="flex gap-3 bg-indigo-500/5 p-4 rounded-xl border border-indigo-500/20">
                      <div className="mt-0.5"><Zap size={16} className="text-indigo-400" /></div>
                      <div className="text-sm text-indigo-100 font-medium leading-relaxed">{act}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Core Metrics Visualizer */}
          <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl shadow-xl">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2"><BarChart className="text-amber-400"/> Core Competencies</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'ATS Resume Score', val: metrics.resume_score, max: 100, col: 'indigo' },
                { label: 'Aptitude Test', val: metrics.aptitude_score, max: 100, col: 'amber' },
                { label: 'Project Impact (Avg)', val: metrics.project_avg, max: 100, col: 'emerald' },
                { label: 'Certificate Power', val: metrics.cert_avg, max: 100, col: 'slate' }
              ].map((m, i) => (
                <div key={i} className="text-center p-4 bg-slate-950 rounded-2xl border border-slate-800">
                  <div className={`text-3xl font-black text-${m.col}-400 mb-1`}>{m.val}</div>
                  <div className="text-xs uppercase font-bold text-slate-500">{m.label}</div>
                  <div className="w-full h-1.5 bg-slate-800 rounded-full mt-3 overflow-hidden">
                    <div className={`h-full bg-${m.col}-500`} style={{ width: `${(m.val/m.max)*100}%` }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Portfolio Snapshot */}
          <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl shadow-xl">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2"><FileText className="text-emerald-400"/> Portfolio Snapshot</h2>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <h3 className="text-sm font-bold text-slate-400 mb-3 border-b border-slate-800 pb-2">Completed Projects</h3>
                {portfolio.projects.length === 0 ? <p className="text-sm text-slate-600">No projects added.</p> : 
                  portfolio.projects.map((p,i) => <div key={i} className="text-sm py-1.5 flex justify-between"><span className="text-slate-300 font-medium">{p.title}</span> <span className="text-emerald-400 font-bold">{p.score}/100</span></div>)
                }
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-400 mb-3 border-b border-slate-800 pb-2">Certifications</h3>
                {portfolio.certificates.length === 0 ? <p className="text-sm text-slate-600">No certificates uploaded.</p> : 
                  portfolio.certificates.map((c,i) => <div key={i} className="text-sm py-1.5 flex justify-between"><span className="text-slate-300 font-medium">{c.title}</span> <span className="text-emerald-400 font-bold">{c.score}/100</span></div>)
                }
              </div>
            </div>
          </div>

        </div>

        {/* ── Right Column: Admin Tools ── */}
        <div className="space-y-8">
          
          {/* Admin Note Engine */}
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-xl flex flex-col h-[400px]">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2"><MessageSquare className="text-indigo-400"/> Private Admin Notes</h2>
            <div className="flex-1 overflow-y-auto mb-4 bg-slate-950 border border-slate-800 rounded-xl p-4 text-sm text-slate-300">
              {admin_notes || "No notes yet. Add a note below regarding mock interview feedback or timeline expectations."}
            </div>
            <textarea 
              placeholder="Add a private note about this student's progress..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm focus:border-indigo-500 outline-none mb-3 resize-none h-24"
            />
            <button className="w-full bg-indigo-500 hover:bg-indigo-600 active:scale-[0.98] text-white font-bold py-2.5 rounded-xl transition-all shadow-lg shadow-indigo-500/20">
              Save Note & Notify TPO
            </button>
          </div>

          {/* Quick Actions Override */}
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-xl">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2"><Lightbulb className="text-amber-400"/> Admin Overrides</h2>
            <div className="space-y-3">
              <button className="w-full flex justify-between items-center text-sm font-bold text-left px-4 py-3 bg-slate-950 border border-slate-800 hover:border-emerald-500/50 rounded-xl transition-colors group">
                Force "Placement Ready" status <CheckCircle size={16} className="text-emerald-500 opacity-0 group-hover:opacity-100" />
              </button>
              <button className="w-full flex justify-between items-center text-sm font-bold text-left px-4 py-3 bg-slate-950 border border-slate-800 hover:border-amber-500/50 rounded-xl transition-colors group">
                Assign Mock Interview #1 <Zap size={16} className="text-amber-500 opacity-0 group-hover:opacity-100" />
              </button>
              <button className="w-full flex justify-between items-center text-sm font-bold text-left px-4 py-3 bg-slate-950 border border-slate-800 hover:border-indigo-500/50 rounded-xl transition-colors group">
                Send Direct Email Warning <MessageSquare size={16} className="text-indigo-500 opacity-0 group-hover:opacity-100" />
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
