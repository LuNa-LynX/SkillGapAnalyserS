import React, { useState } from 'react';
import axios from 'axios';
import { Mail, ArrowLeft, CheckCircle, Loader } from 'lucide-react';

export default function ForgotPassword({ onBack }) {
  const [email, setEmail]   = useState('');
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [msg, setMsg]       = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('loading');
    try {
      const res = await axios.post('/auth/forgot-password', { email });
      setMsg(res.data.message);
      setStatus('success');
    } catch (err) {
      setMsg(err.response?.data?.detail || 'Something went wrong. Please try again.');
      setStatus('error');
    }
  };

  return (
    <div className="max-w-md mx-auto mt-20 p-8 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl backdrop-blur-sm animate-in fade-in duration-300">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-slate-400 hover:text-white text-sm mb-6 transition-colors">
        <ArrowLeft size={16}/> Back to Login
      </button>

      <div className="text-center mb-8">
        <div className="w-14 h-14 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 mx-auto mb-4 flex items-center justify-center">
          <Mail size={28} className="text-indigo-400" />
        </div>
        <h1 className="text-2xl font-bold">Forgot Password?</h1>
        <p className="text-slate-400 mt-2 text-sm">
          Enter your registered email and we'll send you a reset link.
        </p>
      </div>

      {status === 'success' ? (
        <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-6 text-center">
          <CheckCircle size={40} className="text-emerald-400 mx-auto mb-3" />
          <p className="text-emerald-300 font-semibold">Reset Link Sent!</p>
          <p className="text-slate-400 text-sm mt-2">{msg}</p>
          <p className="text-slate-500 text-xs mt-3">Check your inbox (and spam folder).</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {status === 'error' && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-xl text-sm text-center">
              {msg}
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Email Address</label>
            <input
              type="email"
              required
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
              placeholder="student@college.edu"
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
          </div>
          <button
            type="submit"
            disabled={status === 'loading'}
            className="w-full bg-indigo-500 hover:bg-indigo-600 disabled:opacity-70 text-white font-semibold py-3 rounded-xl transition-all flex justify-center items-center gap-2">
            {status === 'loading'
              ? <><Loader size={18} className="animate-spin"/> Sending Reset Link...</>
              : <><Mail size={18}/> Send Reset Link</>}
          </button>
        </form>
      )}
    </div>
  );
}
