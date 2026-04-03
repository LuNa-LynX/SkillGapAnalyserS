import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Brain, Users, PlayCircle, CheckCircle } from 'lucide-react';

export default function Assessments() {
  const [history, setHistory] = useState([]);
  const [activeTest, setActiveTest] = useState(null); // 'aptitude' or 'soft_skills'
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, [activeTest]); // refetch when test finishes

  const fetchHistory = async () => {
    try {
      const res = await axios.get('/assessments');
      setHistory(res.data);
    } catch(e) {}
    finally { setLoading(false); }
  };

  const startTest = async (type) => {
    setLoading(true);
    setResult(null);
    setAnswers({});
    try {
      const res = await axios.get(`/assessments/${type}/questions`);
      setQuestions(res.data);
      setActiveTest(type);
    } catch(e) { alert("Failed to load core test."); }
    finally { setLoading(false); }
  };

  const handleSelect = (qId, ans) => {
    setAnswers(prev => ({ ...prev, [qId]: ans }));
  };

  const submitTest = async () => {
    try {
      const res = await axios.post(`/assessments/${activeTest}/submit`, { answers });
      setResult(res.data);
      setActiveTest(null);
    } catch(e) {}
  };

  if (activeTest) {
    return (
      <div className="max-w-3xl mx-auto pb-16 animate-in fade-in duration-300">
        <button onClick={() => {setActiveTest(null); setResult(null);}} className="text-slate-400 hover:text-white mb-6 font-medium text-sm">← Abort Test</button>
        <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl shadow-2xl">
          <h2 className="text-3xl font-bold mb-6 capitalize">{activeTest.replace('_', ' ')} Assessment</h2>
          
          <div className="space-y-8">
            {questions.map((q, i) => (
              <div key={q.id}>
                <h3 className="font-semibold text-lg mb-3">{i + 1}. {q.text}</h3>
                <div className="space-y-2">
                  {q.options.map((opt, j) => (
                    <label 
                      key={j} 
                      className={`block p-4 rounded-xl border cursor-pointer transition-all ${answers[q.id] === opt ? 'bg-indigo-500/10 border-indigo-500' : 'bg-slate-950 border-slate-800 hover:border-slate-600'}`}>
                      <input type="radio" className="hidden" name={q.id} value={opt} checked={answers[q.id] === opt} onChange={() => handleSelect(q.id, opt)} />
                      {opt}
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <button 
            disabled={Object.keys(answers).length < questions.length}
            onClick={submitTest}
            className="w-full py-4 mt-8 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 text-white font-bold rounded-xl transition-all shadow-lg shadow-indigo-500/20">
            Submit Assessment
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto pb-16 animate-in fade-in duration-500">
      <header className="mb-8">
        <h1 className="text-4xl font-black text-white mb-2">Evaluations Directory</h1>
        <p className="text-slate-400 text-lg">Take tests to prove your competency and earn XP.</p>
      </header>
      
      {result && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 p-6 rounded-2xl mb-8 flex justify-between items-center text-emerald-400">
          <div>
            <h3 className="font-bold text-xl flex items-center gap-2"><CheckCircle /> Test Completed</h3>
            <p className="text-sm opacity-90">{result.feedback}</p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-black">{result.score}%</div>
            <div>+{result.xp_earned} XP Earned</div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 hover:-translate-y-1 transition-transform group shadow-xl">
           <div className="w-16 h-16 bg-blue-500/20 text-blue-400 rounded-2xl flex items-center justify-center mb-6">
             <Brain size={32} />
           </div>
           <h2 className="text-2xl font-bold mb-2">Aptitude Test</h2>
           <p className="text-slate-400 mb-6 h-12">Math, logic, and reasoning questions often found in preliminary screening rounds.</p>
           <button onClick={() => startTest('aptitude')} className="w-full bg-slate-800 hover:bg-blue-500 hover:text-white transition-colors text-blue-400 font-bold py-3 rounded-xl flex justify-center items-center gap-2">
             <PlayCircle /> Take Assessment
           </button>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 hover:-translate-y-1 transition-transform group shadow-xl">
           <div className="w-16 h-16 bg-purple-500/20 text-purple-400 rounded-2xl flex items-center justify-center mb-6">
             <Users size={32} />
           </div>
           <h2 className="text-2xl font-bold mb-2">Soft Skills Assessment</h2>
           <p className="text-slate-400 mb-6 h-12">Behavioral scenario questions targeting communication and teamwork.</p>
           <button onClick={() => startTest('soft_skills')} className="w-full bg-slate-800 hover:bg-purple-500 hover:text-white transition-colors text-purple-400 font-bold py-3 rounded-xl flex justify-center items-center gap-2">
             <PlayCircle /> Take Assessment
           </button>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8">
        <h3 className="text-xl font-bold mb-4">Past Results</h3>
        <div className="space-y-3">
          {history.length === 0 && <p className="text-slate-500 text-center py-4">No assessments taken yet.</p>}
          {history.map(h => (
            <div key={h.id} className="flex justify-between items-center p-4 bg-slate-950 border border-slate-800 rounded-xl">
               <div>
                 <div className="font-bold capitalize">{h.type.replace('_', ' ')} Assessment</div>
                 <div className="text-xs text-slate-500">{new Date(h.created_at).toLocaleDateString()}</div>
               </div>
               <div className={`font-black text-lg ${h.total_score >= 80 ? 'text-emerald-400' : 'text-amber-400'}`}>
                 {h.total_score}%
               </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
