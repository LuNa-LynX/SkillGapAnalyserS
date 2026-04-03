import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Flame, Star, Trophy, Target, Activity, FileText } from 'lucide-react';
import axios from 'axios';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await axios.get('/users/me/profile');
      setProfile(res.data);
    } catch(e) {
      console.error(e);
    }
  };

  const currentLevel = profile ? Math.floor(profile.total_xp / 100) + 1 : 1;
  const xpForNextLevel = currentLevel * 100;
  const currentLevelXp = profile ? profile.total_xp % 100 : 0;
  const xpPercent = (currentLevelXp / 100) * 100;

  return (
    <div className="space-y-6">
      <header className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Welcome Back! 👋</h1>
          <p className="text-slate-400 text-lg">Let's get you placement ready.</p>
        </div>
        {profile && (
          <div className="flex items-center gap-4 bg-slate-900 border border-slate-800 p-3 rounded-2xl">
            <div className="flex items-center gap-2 px-3 py-1 bg-amber-500/10 text-amber-500 rounded-lg font-bold border border-amber-500/20">
              <Flame size={18} /> {profile.current_streak} Day Streak
            </div>
            <div className="flex items-center gap-2 px-3 py-1 bg-purple-500/10 text-purple-400 rounded-lg font-bold border border-purple-500/20">
               Lvl {currentLevel}
            </div>
          </div>
        )}
      </header>

      {/* Overview Cards & Gamification */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <button onClick={() => navigate('/analysis')} className="text-left bg-slate-900/60 border border-slate-800 rounded-2xl p-6 relative overflow-hidden group hover:border-indigo-500/50 transition-colors shadow-lg">
          <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
            <Activity className="w-24 h-24" />
          </div>
          <h3 className="text-slate-400 font-medium mb-1">Gap Analysis</h3>
          <div className="text-3xl font-bold text-white mb-2">Actionable</div>
          <div className="text-sm border border-slate-700 bg-slate-800/50 rounded-full px-3 py-1 inline-block text-indigo-400">View Gaps</div>
        </button>

        <button onClick={() => navigate('/resume')} className="text-left bg-slate-900/60 border border-slate-800 rounded-2xl p-6 relative overflow-hidden group hover:border-emerald-500/50 transition-colors shadow-lg">
          <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
             <FileText className="w-24 h-24" />
          </div>
          <h3 className="text-slate-400 font-medium mb-1">ATS Resume</h3>
          <div className="text-3xl font-bold text-white mb-2">Upload/Build</div>
          <div className="text-sm text-emerald-400 font-medium bg-emerald-500/10 inline-block px-3 py-1 rounded-full border border-emerald-500/20">Resume Engine</div>
        </button>

        <button onClick={() => navigate('/roadmap')} className="text-left bg-slate-900/60 border border-slate-800 rounded-2xl p-6 relative overflow-hidden group hover:border-blue-500/50 transition-colors shadow-lg">
          <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
            <Target className="w-24 h-24" />
          </div>
          <h3 className="text-slate-400 font-medium mb-1">Learning Roadmap</h3>
          <div className="text-3xl font-bold text-white mb-3 mt-1">Journey</div>
          <div className="text-sm font-semibold bg-blue-500/10 text-blue-400 px-3 py-1.5 rounded-lg inline-block transition-colors border border-blue-500/20">
            Continue Path
          </div>
        </button>
      </div>

      {profile && (
        <div className="mt-6 bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <div className="flex justify-between items-end mb-2">
            <div>
              <h3 className="font-bold text-lg flex items-center gap-2"><Trophy className="text-amber-400" size={20} /> Current XP Status</h3>
              <p className="text-sm text-slate-400">Complete roadmap tasks to earn XP and level up!</p>
            </div>
            <div className="text-right">
              <span className="text-2xl font-black text-indigo-400">{profile.total_xp}</span> <span className="text-slate-500">XP</span>
            </div>
          </div>
          <div className="w-full bg-slate-800 h-4 rounded-full overflow-hidden border border-slate-700 mt-4">
             <div className="bg-gradient-to-r from-indigo-500 to-purple-500 h-full rounded-full transition-all duration-1000 relative" style={{width: `${xpPercent}%`}}>
                <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
             </div>
          </div>
          <div className="flex justify-between text-xs text-slate-500 mt-2 font-semibold">
            <span>Level {currentLevel}</span>
            <span>{100 - currentLevelXp} XP to Level {currentLevel + 1}</span>
          </div>
        </div>
      )}

      {/* Call to action section for beginners */}
      <div className="bg-gradient-to-r from-indigo-900/20 to-purple-900/20 border border-indigo-500/30 rounded-2xl p-8 text-center mt-8 shadow-xl">
        <div className="w-16 h-16 bg-indigo-500/20 text-indigo-400 flex items-center justify-center rounded-2xl mx-auto mb-4 border border-indigo-500/30">
          <Target size={32} />
        </div>
        <h2 className="text-2xl font-bold mb-3">Goal Detection Module</h2>
        <p className="text-slate-300 mb-6 max-w-xl mx-auto">
          We need to understand your professional goal before calculating your skill gaps. Set your target role to unlock features.
        </p>
        <button onClick={() => navigate('/goals')} className="bg-indigo-500 hover:bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-indigo-500/25 transition-all active:scale-[0.98]">
          Find My Target Role
        </button>
      </div>
    </div>
  );
}
