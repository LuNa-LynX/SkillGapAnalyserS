import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import ForgotPassword from './ForgotPassword';


export default function Login() {
  const [isLogin, setIsLogin]   = useState(true);
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const { login, signup } = useAuth();
  const [role, setRole] = useState('student'); // 'student' or 'admin'

  if (showForgot) return <ForgotPassword onBack={() => setShowForgot(false)} />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isLogin) {
        await login(email, password);
      } else {
        await signup(email, password);
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Invalid credentials. Please check your email and password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-16 p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl backdrop-blur-md">
      <div className="text-center mb-8">
        <div className="w-16 h-16 rounded-3xl bg-indigo-500 mx-auto mb-4 flex items-center justify-center shadow-lg shadow-indigo-500/20">
          <span className="text-3xl font-bold text-white">AI</span>
        </div>
        <h1 className="text-2xl font-black text-white">Placement Readiness</h1>
        <p className="text-slate-400 mt-2 text-sm font-medium">Log in to your specialized dashboard</p>
      </div>

      {/* Login Role Tabs */}
      <div className="flex bg-slate-950 p-1 rounded-2xl mb-8 border border-slate-800">
        <button 
          onClick={() => setRole('student')}
          className={`flex-1 py-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-all ${role === 'student' ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20' : 'text-slate-500 hover:text-slate-300'}`}
        >
          Student Login
        </button>
        <button 
          onClick={() => setRole('admin')}
          className={`flex-1 py-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-all ${role === 'admin' ? 'bg-slate-800 text-white border border-slate-700' : 'text-slate-500 hover:text-slate-300'}`}
        >
          Admin Portal
        </button>
      </div>

      {error && (
        <div className="mb-6 bg-red-500/5 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl text-xs font-medium text-center">
          {error}
        </div>
      )}

      {role === 'admin' && (
        <div className="mb-6 bg-amber-500/5 border border-amber-500/20 text-amber-500/90 p-4 rounded-xl text-xs font-medium italic">
          <strong>Note:</strong> Admin credentials required. Only TPO and authorized staff can access this section. 
          <br/><span className="text-slate-500 mt-1 block">Default: admin@aiprep.com / admin123</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1">Email Address</label>
          <input 
            type="email" 
            required 
            className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-5 py-3.5 text-white outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all text-sm"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={role === 'admin' ? 'admin@college.edu' : 'student@college.edu'}
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1">Password</label>
          <input 
            type="password" 
            required 
            className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-5 py-3.5 text-white outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all text-sm"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />
        </div>
        
        <button 
          type="submit" 
          disabled={loading}
          className={`w-full ${role === 'admin' ? 'bg-slate-100 text-slate-900' : 'bg-indigo-500 text-white'} hover:opacity-90 active:scale-[0.98] font-black py-4 rounded-2xl transition-all shadow-xl disabled:opacity-70 flex items-center justify-center disabled:cursor-not-allowed mt-2`}
        >
          {loading ? (
             <span className="w-5 h-5 border-2 border-current/30 border-t-current rounded-full animate-spin"></span>
          ) : (role === 'admin' ? 'ENTER ADMIN CONSOLE' : (isLogin ? 'SIGN IN' : 'CREATE ACCOUNT'))}
        </button>

        {isLogin && (
          <div className="text-center pt-2">
            <button
              type="button"
              onClick={() => setShowForgot(false)} // Should be connected to setShowForgot flow
              className="text-xs font-bold text-slate-500 hover:text-indigo-400 transition-colors uppercase tracking-widest">
              Forgot Password?
            </button>
          </div>
        )}
      </form>

      {role === 'student' && (
        <div className="mt-8 text-center text-xs font-bold text-slate-500 uppercase tracking-widest">
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button 
            onClick={() => setIsLogin(!isLogin)} 
            className="text-indigo-400 hover:text-indigo-300 transition-colors cursor-pointer ml-1"
          >
            {isLogin ? 'Sign up' : 'Sign in'}
          </button>
        </div>
      )}
    </div>
  );
}
