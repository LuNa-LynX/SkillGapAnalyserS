import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Target, AlertTriangle, CheckCircle, BrainCircuit, Activity } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function SkillGapAnalyzer() {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchAnalysis();
  }, []);

  const fetchAnalysis = async () => {
    try {
      const res = await axios.get('/skills/analyze');
      setAnalysis(res.data);
    } catch (e) {
      if (e.response?.data?.detail?.includes("Target role not set")) {
        navigate('/goals');
      } else {
        setError('Failed to load skill gap analysis. Please try again later.');
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-20 animate-pulse text-indigo-400">
      <BrainCircuit size={48} className="mb-4 animate-bounce" />
      <p className="text-xl font-bold">Analyzing your profile against industry standards...</p>
    </div>
  );

  if (error) return <div className="text-red-400 bg-red-500/10 p-4 border border-red-500/20 rounded-xl my-8">{error}</div>;
  if (!analysis) return null;

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12 mt-4">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-indigo-400 font-semibold mb-2">
            <Target size={20} /> Target Role: {analysis.target_role}
          </div>
          <h1 className="text-4xl font-black text-white">Skill Gap Analysis</h1>
          <p className="text-slate-400 text-lg mt-2">Here is exactly what you need to learn to become placement ready.</p>
        </div>
        <button 
          onClick={() => navigate('/roadmap')}
          className="bg-indigo-500 hover:bg-indigo-600 active:scale-95 transition-all text-white font-bold py-3 px-6 rounded-xl shadow-lg shadow-indigo-500/20 flex items-center gap-2">
          <Activity size={20} /> Generate Roadmap
        </button>
      </header>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
           <div className="text-sm font-medium text-slate-400 mb-2">Role Match</div>
           <div className="text-5xl font-black text-white flex items-baseline gap-1">
             <span className={analysis.match_percentage > 70 ? 'text-emerald-400' : analysis.match_percentage > 40 ? 'text-amber-400' : 'text-red-400'}>
               {analysis.match_percentage}%
             </span>
           </div>
           <div className="w-full bg-slate-800 h-2 mt-4 rounded-full overflow-hidden">
             <div className="h-full bg-indigo-500 rounded-full" style={{width: `${analysis.match_percentage}%`}}></div>
           </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
           <div className="text-sm font-medium text-slate-400 mb-2">Missing Critical Skills</div>
           <div className="text-4xl font-bold text-white mb-2">{analysis.missing_critical.length}</div>
           <p className="text-sm text-amber-500/80">These are deal-breakers for interviews.</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
           <div className="text-sm font-medium text-slate-400 mb-2">Skills to Upgrade</div>
           <div className="text-4xl font-bold text-white mb-2">{analysis.gaps_found.length}</div>
           <p className="text-sm text-indigo-400/80">Partial knowledge detected. Need mastery.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
        {/* Missing / Gap Skills */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <AlertTriangle className="text-amber-500" /> Improvement Areas
          </h2>
          <div className="space-y-4">
            {analysis.gaps_found.map((gap, i) => (
              <div key={i} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-amber-500/30 transition-colors">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="text-xl font-bold text-white">{gap.skill_name}</h3>
                    <span className={`text-xs px-2 py-1 rounded-md mt-1 inline-block ${gap.importance === 'mandatory' ? 'bg-red-500/20 text-red-400' : 'bg-slate-800 text-slate-400'}`}>
                      {gap.importance.toUpperCase()}
                    </span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-slate-400">Current Level</div>
                    <div className="font-bold text-lg text-white">{gap.current_level} <span className="text-slate-500 text-sm">/ 10</span></div>
                  </div>
                </div>

                <div>
                   <div className="flex justify-between text-xs mb-1">
                     <span className="text-slate-400">Target Gap: {gap.gap_size} pts</span>
                     <span className="text-indigo-400">Goal: {gap.required_level}</span>
                   </div>
                   <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden flex">
                     <div className="bg-emerald-500 h-full" style={{width: `${(gap.current_level/10)*100}%`}}></div>
                     <div className="bg-amber-500/50 h-full" style={{width: `${(gap.gap_size/10)*100}%`}}></div>
                   </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Mastered Skills */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <CheckCircle className="text-emerald-500" /> Covered Skills
          </h2>
          <div className="space-y-4">
            {analysis.covered_skills.length > 0 ? analysis.covered_skills.map((skill, i) => (
              <div key={i} className="bg-emerald-950/20 border border-emerald-900/30 rounded-2xl p-5 flex justify-between items-center">
                <h3 className="text-lg font-bold text-emerald-100">{skill.skill_name}</h3>
                <div className="flex items-center gap-2">
                  <div className="text-sm text-emerald-400/80 hidden sm:block">Proficient</div>
                  <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
                    {skill.level}
                  </div>
                </div>
              </div>
            )) : (
              <div className="bg-slate-900/50 border border-slate-800 border-dashed rounded-2xl p-8 text-center text-slate-500">
                Let's start learning and fill this section up!
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
