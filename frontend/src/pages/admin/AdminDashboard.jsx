import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, AlertTriangle, CheckCircle, TrendingUp, BarChart, BookOpen, Clock, Activity } from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const { data } = await axios.get('/admin/dashboard-stats');
      setStats(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !stats) {
    return (
      <div className="flex items-center justify-center py-20 animate-pulse text-indigo-400 font-bold">
        Loading Admin Analytics...
      </div>
    );
  }

  return (
    <div className="animate-in fade-in duration-500 max-w-7xl mx-auto">
      <header className="mb-8">
        <h1 className="text-3xl font-black text-white">Admin Dashboard</h1>
        <p className="text-slate-400">Platform overview and placement readiness analytics</p>
      </header>

      {/* TOP CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-xl flex items-center gap-4">
          <div className="w-14 h-14 bg-indigo-500/20 rounded-2xl flex items-center justify-center border border-indigo-500/30">
            <Users size={28} className="text-indigo-400" />
          </div>
          <div>
            <div className="text-slate-400 text-sm font-semibold uppercase tracking-wider">Total Students</div>
            <div className="text-3xl font-black">{stats.total_students}</div>
          </div>
        </div>
        
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-xl flex items-center gap-4">
          <div className="w-14 h-14 bg-emerald-500/20 rounded-2xl flex items-center justify-center border border-emerald-500/30">
            <CheckCircle size={28} className="text-emerald-400" />
          </div>
          <div>
            <div className="text-slate-400 text-sm font-semibold uppercase tracking-wider">Placement Ready</div>
            <div className="text-3xl font-black">{stats.placement_ready}</div>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-xl flex items-center gap-4">
          <div className="w-14 h-14 bg-red-500/20 rounded-2xl flex items-center justify-center border border-red-500/30">
            <AlertTriangle size={28} className="text-red-400" />
          </div>
          <div>
            <div className="text-slate-400 text-sm font-semibold uppercase tracking-wider">At Risk</div>
            <div className="text-3xl font-black">{stats.at_risk}</div>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-xl flex items-center gap-4">
          <div className="w-14 h-14 bg-amber-500/20 rounded-2xl flex items-center justify-center border border-amber-500/30">
            <Activity size={28} className="text-amber-400" />
          </div>
          <div>
            <div className="text-slate-400 text-sm font-semibold uppercase tracking-wider">Active Students</div>
            <div className="text-3xl font-black">{stats.active_students}</div>
          </div>
        </div>
      </div>

      {/* MID SECTION - CHARTS/AVERAGES */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Averages */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-5">
          <h2 className="text-xl font-bold flex items-center gap-2 mb-4"><BarChart className="text-indigo-400"/> Platform Averages</h2>
          
          <div className="mb-4">
            <div className="flex justify-between mb-1.5 text-sm font-bold">
              <span className="text-slate-300">Resume ATS Score</span>
              <span className="text-white">{stats.avg_resume_score}/100</span>
            </div>
            <div className="h-3 w-full bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${stats.avg_resume_score}%` }}></div>
            </div>
          </div>

          <div className="mb-4">
            <div className="flex justify-between mb-1.5 text-sm font-bold">
              <span className="text-slate-300">Technical Skill Gap</span>
              <span className="text-white">{stats.avg_skill_score}/100</span>
            </div>
            <div className="h-3 w-full bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${stats.avg_skill_score}%` }}></div>
            </div>
          </div>

          <div className="mb-4">
            <div className="flex justify-between mb-1.5 text-sm font-bold">
              <span className="text-slate-300">Aptitude Score</span>
              <span className="text-white">{stats.avg_apt_score}/100</span>
            </div>
            <div className="h-3 w-full bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-amber-500 rounded-full" style={{ width: `${stats.avg_apt_score}%` }}></div>
            </div>
          </div>

          <div className="mb-4">
            <div className="flex justify-between mb-1.5 text-sm font-bold">
              <span className="text-slate-300">Soft Skills / Communication</span>
              <span className="text-white">{stats.avg_soft_skill_score}/100</span>
            </div>
            <div className="h-3 w-full bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-pink-500 rounded-full" style={{ width: `${stats.avg_soft_skill_score}%` }}></div>
            </div>
          </div>
        </div>

        {/* Global insights */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
          <h2 className="text-xl font-bold flex items-center gap-2 mb-6"><TrendingUp className="text-emerald-400"/> Analytics & Insights</h2>
          
          <div className="space-y-6">
            <div>
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Top Weak Skills Coast-to-Coast</h3>
              <div className="flex flex-wrap gap-2">
                {stats.weak_skills.map((ws, i) => (
                  <span key={i} className="bg-red-500/10 text-red-400 border border-red-500/20 px-3 py-1.5 rounded-xl text-sm font-semibold">
                    {ws}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Target Roles</h3>
                <div className="space-y-2">
                  {Object.entries(stats.target_roles).map(([role, count]) => (
                    <div key={role} className="flex justify-between text-sm">
                      <span className="text-slate-300">{role}</span>
                      <span className="font-bold">{count}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Dept. Breakdown</h3>
                <div className="space-y-2">
                  {Object.entries(stats.dept_distribution).map(([dept, count]) => (
                    <div key={dept} className="flex justify-between text-sm">
                      <span className="text-slate-300">{dept}</span>
                      <span className="font-bold border border-slate-700 bg-slate-800 px-2 rounded-lg">{count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
          </div>
        </div>
      </div>
    </div>
  );
}
