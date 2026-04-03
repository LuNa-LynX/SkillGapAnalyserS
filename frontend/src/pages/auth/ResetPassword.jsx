import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Lock, CheckCircle, AlertTriangle, Loader, ArrowLeft } from 'lucide-react';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate       = useNavigate();
  const token          = searchParams.get('token');

  const [password,  setPassword]  = useState('');
  const [confirm,   setConfirm]   = useState('');
  const [status,    setStatus]    = useState('idle'); // idle | loading | success | error
  const [msg,       setMsg]       = useState('');

  useEffect(() => {
    if (!token) { setStatus('error'); setMsg('No reset token found. Please request a new link.'); }
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirm) {
      setStatus('error'); setMsg('Passwords do not match.'); return;
    }
    if (password.length < 6) {
      setStatus('error'); setMsg('Password must be at least 6 characters.'); return;
    }
    setStatus('loading');
    try {
      const res = await axios.post('/auth/reset-password', { token, new_password: password });
      setMsg(res.data.message);
      setStatus('success');
      // Auto-redirect to login after 3 seconds
      setTimeout(() => navigate('/login'), 3000);
    } catch (err) {
      setMsg(err.response?.data?.detail || 'Invalid or expired link. Please request a new one.');
      setStatus('error');
    }
  };

  return (
    <div className="max-w-md mx-auto mt-20 p-8 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl backdrop-blur-sm animate-in fade-in duration-300">
      <div className="text-center mb-8">
        <div className="w-14 h-14 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 mx-auto mb-4 flex items-center justify-center">
          <Lock size={28} className="text-indigo-400" />
        </div>
        <h1 className="text-2xl font-bold">Set New Password</h1>
        <p className="text-slate-400 mt-2 text-sm">Choose a strong password for your account.</p>
      </div>

      {status === 'success' ? (
        <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-6 text-center">
          <CheckCircle size={40} className="text-emerald-400 mx-auto mb-3" />
          <p className="text-emerald-300 font-semibold">Password Updated!</p>
          <p className="text-slate-400 text-sm mt-2">{msg}</p>
          <p className="text-slate-500 text-xs mt-3 animate-pulse">Redirecting to login...</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {(status === 'error') && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
              <AlertTriangle size={16}/> {msg}
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">New Password</label>
            <input
              type="password" required
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
              placeholder="At least 6 characters"
              value={password} onChange={e => setPassword(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Confirm Password</label>
            <input
              type="password" required
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
              placeholder="Repeat your password"
              value={confirm} onChange={e => setConfirm(e.target.value)}
            />
          </div>
          <button
            type="submit" disabled={status === 'loading' || !token}
            className="w-full bg-indigo-500 hover:bg-indigo-600 disabled:opacity-70 text-white font-semibold py-3 rounded-xl transition-all flex justify-center items-center gap-2">
            {status === 'loading'
              ? <><Loader size={18} className="animate-spin"/>Updating Password...</>
              : <><Lock size={18}/>Update Password</>}
          </button>
          <button type="button" onClick={() => navigate('/login')} className="w-full flex items-center justify-center gap-2 text-slate-400 hover:text-white text-sm transition-colors">
            <ArrowLeft size={14}/> Back to Login
          </button>
        </form>
      )}
    </div>
  );
}
