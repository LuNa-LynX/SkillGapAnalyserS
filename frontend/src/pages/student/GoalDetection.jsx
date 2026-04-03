import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Target, Search, CheckCircle, ChevronRight, Briefcase } from 'lucide-react';

export default function GoalDetection() {
  const [knowsGoal, setKnowsGoal] = useState(null);
  const [roles, setRoles] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [selectedRole, setSelectedRole] = useState(null);
  const [loading, setLoading] = useState(true);

  // Survey State
  const [survey, setSurvey] = useState({ coding: 5, design: 5, data: 5 });
  const [isSurveying, setIsSurveying] = useState(false);

  useEffect(() => {
    fetchRoles();
  }, []);

  const fetchRoles = async () => {
    try {
      const res = await axios.get('/goals/roles');
      setRoles(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const submitSurvey = async () => {
    setIsSurveying(true);
    try {
      const res = await axios.post('/goals/recommend', survey);
      setRecommendations(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSurveying(false);
    }
  };

  const confirmRole = async (roleId) => {
    try {
      await axios.post(`/goals/set-target?role_id=${roleId}`);
      window.location.href = '/dashboard'; // or router navigation
    } catch (e) {
      console.error(e);
    }
  };

  if (knowsGoal === null) {
    return (
      <div className="max-w-2xl mx-auto text-center mt-12 space-y-8 animate-in zoom-in duration-500">
        <div className="w-20 h-20 bg-emerald-500/20 text-emerald-400 rounded-3xl mx-auto flex items-center justify-center border border-emerald-500/30">
          <Target size={40} />
        </div>
        <div>
          <h1 className="text-3xl font-bold mb-4">Professional Goal Detection</h1>
          <p className="text-xl text-slate-400">Do you know what job role you are aiming for?</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
          <button 
            onClick={() => setKnowsGoal(true)}
            className="group bg-slate-900 border border-slate-800 hover:border-emerald-500/50 hover:bg-slate-800 p-8 rounded-3xl transition-all flex flex-col items-center gap-4">
            <CheckCircle size={32} className="text-emerald-400 group-hover:scale-110" />
            <span className="text-lg font-semibold">Yes, I have a specific target</span>
          </button>
          <button 
            onClick={() => setKnowsGoal(false)}
            className="group bg-slate-900 border border-slate-800 hover:border-indigo-500/50 hover:bg-slate-800 p-8 rounded-3xl transition-all flex flex-col items-center gap-4">
            <Search size={32} className="text-indigo-400 group-hover:scale-110" />
            <span className="text-lg font-semibold">No, please help me decide</span>
          </button>
        </div>
      </div>
    );
  }

  if (knowsGoal === true) {
    return (
      <div className="max-w-2xl mx-auto mt-8 animate-in fade-in">
        <button onClick={() => setKnowsGoal(null)} className="text-slate-400 mb-6 flex items-center gap-2 hover:text-white">← Back</button>
        <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-3"><Briefcase className="text-emerald-500" /> Select Your Target Role</h2>
          
          <div className="space-y-3 mb-8">
            {roles.map(role => (
              <div 
                key={role.id} 
                onClick={() => setSelectedRole(role.id)}
                className={`p-4 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${selectedRole === role.id ? 'bg-emerald-500/10 border-emerald-500' : 'bg-slate-950 border-slate-800 hover:border-slate-600'}`}>
                <div>
                  <div className="font-semibold text-lg">{role.title}</div>
                  <div className="text-slate-400 text-sm mt-1">{role.description}</div>
                </div>
                {selectedRole === role.id && <CheckCircle className="text-emerald-400" />}
              </div>
            ))}
          </div>

          <button 
            disabled={!selectedRole}
            onClick={() => confirmRole(selectedRole)}
            className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white rounded-xl font-bold transition-all shadow-lg shadow-emerald-500/20">
            Confirm Selection
          </button>
        </div>
      </div>
    );
  }

  // knowsGoal === false -> Show survey
  return (
    <div className="max-w-4xl mx-auto mt-8 animate-in fade-in">
       <button onClick={() => setKnowsGoal(null)} className="text-slate-400 mb-6 flex items-center gap-2 hover:text-white">← Back</button>
       
       {recommendations.length > 0 ? (
         <div>
            <h2 className="text-2xl font-bold mb-2">Our Top Recommendations</h2>
            <p className="text-slate-400 mb-8">Based on your interests, here are the roles with the highest fit scores.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recommendations.map(req => (
                <div key={req.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 relative group overflow-hidden hover:-translate-y-1 transition-all hover:shadow-xl hover:shadow-indigo-500/10">
                  <div className="absolute top-4 right-4 text-xs font-bold bg-indigo-500/20 text-indigo-300 px-3 py-1 rounded-full border border-indigo-500/30">
                    {req.match_score}% Match
                  </div>
                  <h3 className="text-xl font-bold mb-2 mt-4">{req.title}</h3>
                  <p className="text-sm text-slate-400 mb-6 h-12 line-clamp-2">{req.description}</p>
                  <div className="text-sm border-t border-slate-800 pt-4 flex justify-between items-center">
                    <span className="text-emerald-400">${req.avg_salary ? req.avg_salary.toLocaleString() : "N/A"}/yr</span>
                    <button onClick={() => confirmRole(req.id)} className="text-white hover:text-indigo-400 font-semibold flex items-center gap-1 group/btn">
                      Select <ChevronRight size={16} className="group-hover/btn:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
         </div>
       ) : (
         <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold mb-6">Discover Your Path</h2>
            <p className="text-slate-400 mb-8">Rate your interest from 1 to 10 in the following areas to help us find the perfect career fit.</p>

            <div className="space-y-6">
              <div>
                <label className="flex justify-between mb-2"><span className="font-semibold">Coding & Logic</span> <span className="text-indigo-400">{survey.coding}/10</span></label>
                <input type="range" min="1" max="10" value={survey.coding} onChange={(e) => setSurvey({...survey, coding: parseInt(e.target.value)})} className="w-full accent-indigo-500" />
              </div>
              <div>
                <label className="flex justify-between mb-2"><span className="font-semibold">Design & User Experience</span> <span className="text-pink-400">{survey.design}/10</span></label>
                <input type="range" min="1" max="10" value={survey.design} onChange={(e) => setSurvey({...survey, design: parseInt(e.target.value)})} className="w-full accent-pink-500" />
              </div>
              <div>
                <label className="flex justify-between mb-2"><span className="font-semibold">Data Processing & Math</span> <span className="text-emerald-400">{survey.data}/10</span></label>
                <input type="range" min="1" max="10" value={survey.data} onChange={(e) => setSurvey({...survey, data: parseInt(e.target.value)})} className="w-full accent-emerald-500" />
              </div>

              <button 
                onClick={submitSurvey}
                disabled={isSurveying}
                className="w-full py-4 mt-8 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 font-bold rounded-xl transition-all shadow-lg shadow-indigo-500/20">
                {isSurveying ? 'Analyzing...' : 'Generate Recommendations'}
              </button>
            </div>
         </div>
       )}
    </div>
  );
}
