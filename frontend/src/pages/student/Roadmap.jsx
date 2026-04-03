import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Route, Play, CheckCircle, Code2, BookOpen, Star, RefreshCw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Roadmap() {
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [generating, setGenerating] = useState(false);
  const { user } = useAuth(); // we can trigger a profile reload to show updated XP if we want

  useEffect(() => {
    fetchRoadmap();
  }, []);

  const fetchRoadmap = async () => {
    try {
      const res = await axios.get('/roadmap');
      setRoadmap(res.data);
    } catch (e) {
      setError('Failed to load roadmap.');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      await axios.post('/roadmap/generate');
      await fetchRoadmap();
    } catch (e) {
      setError('Could not generate roadmap.');
    } finally {
      setGenerating(false);
    }
  };

  const handleComplete = async (taskId) => {
    try {
      await axios.post(`/roadmap/tasks/${taskId}/complete`);
      // Update local state to reflect completion
      const updatedTasks = roadmap.tasks.map(t => 
        t.id === taskId ? { ...t, status: 'done' } : t
      );
      setRoadmap({ ...roadmap, tasks: updatedTasks });
    } catch (e) {
      alert("Failed to complete task.");
    }
  };

  const getIcon = (type, isDone) => {
    const colorClass = isDone ? "text-emerald-400" : "text-indigo-400";
    if (type === 'learn') return <BookOpen className={colorClass} size={24} />;
    if (type === 'practice') return <Code2 className={colorClass} size={24} />;
    return <Star className={colorClass} size={24} />;
  };

  if (loading) return <div className="text-center py-20 text-slate-400 animate-pulse">Loading Path...</div>;

  if (!roadmap || !roadmap.has_roadmap) {
    return (
      <div className="max-w-2xl mx-auto mt-16 text-center animate-in fade-in duration-500">
        <div className="w-24 h-24 bg-indigo-500/20 rounded-full mx-auto flex items-center justify-center border border-indigo-500/30 mb-6">
          <Route size={48} className="text-indigo-400" />
        </div>
        <h1 className="text-4xl font-bold mb-4">Your Professional Path</h1>
        <p className="text-slate-400 text-lg mb-8 max-w-lg mx-auto">
          You haven't generated a customized learning roadmap yet. It will calculate specific daily and weekly tasks to bridge your skill gaps.
        </p>
        <button 
          disabled={generating}
          onClick={handleGenerate}
          className="bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 text-white font-bold py-4 px-8 rounded-2xl shadow-lg shadow-indigo-500/20 active:scale-[0.98] transition-all flex items-center gap-3 mx-auto">
          {generating ? <RefreshCw className="animate-spin" /> : <Play />} 
          {generating ? 'Generating your personalized roadmap...' : 'Generate Roadmap Journey'}
        </button>
      </div>
    );
  }

  const completedCount = roadmap.tasks.filter(t => t.status === 'done').length;
  const progressPercent = Math.round((completedCount / roadmap.tasks.length) * 100) || 0;

  return (
    <div className="max-w-4xl mx-auto pb-16 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header className="mb-12">
        <h1 className="text-4xl font-black text-white mb-2">Learning Roadmap</h1>
        <p className="text-slate-400 text-lg flex justify-between items-center">
          <span>Complete tasks to earn XP and level up.</span>
          <span className="font-bold text-indigo-400">Level {progressPercent === 100 ? 'Up!' : 'Progress: ' + progressPercent + '%'}</span>
        </p>
        <div className="w-full h-3 bg-slate-900 rounded-full mt-4 border border-slate-800 overflow-hidden">
          <div className="bg-gradient-to-r from-indigo-500 to-purple-500 h-full rounded-full transition-all duration-1000" style={{width: `${progressPercent}%`}}></div>
        </div>
      </header>

      <div className="space-y-6 relative before:absolute before:inset-0 before:ml-6 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-800 before:to-transparent">
        {roadmap.tasks.map((task, index) => {
          const isDone = task.status === 'done';
          return (
            <div key={task.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
              
              {/* Timeline dot */}
              <div className={`flex items-center justify-center w-12 h-12 rounded-full border-4 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 
                ${isDone ? 'bg-slate-900 border-emerald-500' : 'bg-slate-900 border-indigo-500'}`}>
                {getIcon(task.task_type, isDone)}
              </div>

              {/* Task Card */}
              <div className="w-[calc(100%-4rem)] md:w-[calc(50%-3rem)] p-4 rounded-2xl border bg-slate-900 shadow-xl transition-all duration-300
                hover:-translate-y-1 hover:shadow-indigo-500/10 
                border-slate-800">
                <div className="flex justify-between items-start mb-2">
                  <div className={`text-xs px-2 py-1 rounded font-bold uppercase ${task.task_type === 'project' ? 'bg-purple-500/20 text-purple-400' : 'bg-slate-800 text-slate-400'}`}>
                    {task.task_type}
                  </div>
                  <div className="text-xs font-bold text-amber-400 bg-amber-500/10 px-2 py-1 rounded-full border border-amber-500/20">
                    +{task.xp_reward} XP
                  </div>
                </div>
                
                <h3 className={`font-bold text-lg mb-2 ${isDone ? 'text-slate-500 line-through' : 'text-white'}`}>{task.title}</h3>
                <p className={`text-sm mb-4 ${isDone ? 'text-slate-600' : 'text-slate-400'}`}>{task.description}</p>
                
                {!isDone ? (
                  <button 
                    onClick={() => handleComplete(task.id)}
                    className="w-full bg-slate-800 hover:bg-emerald-500 hover:text-white transition-colors text-emerald-400 font-semibold py-2 rounded-xl flex items-center justify-center gap-2 border border-slate-700 hover:border-emerald-500">
                    <CheckCircle size={18} /> Mark Complete
                  </button>
                ) : (
                  <div className="w-full bg-emerald-500/10 text-emerald-500 font-semibold py-2 rounded-xl flex items-center justify-center gap-2 border border-emerald-500/30">
                    <CheckCircle size={18} /> Completed
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
