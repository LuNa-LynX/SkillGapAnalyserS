import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { Brain, LogOut, FileText, Target, Activity, Map, FolderKanban, ShieldCheck, MessageSquare } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  const links = [
    { name: 'Dashboard', to: '/', icon: <Brain size={18} /> },
    { name: 'Resume Engine', to: '/resume', icon: <FileText size={18} /> },
    { name: 'Goal Setup', to: '/goals', icon: <Target size={18} /> },
    { name: 'Gap Analysis', to: '/analysis', icon: <Activity size={18} /> },
    { name: 'Roadmap', to: '/roadmap', icon: <Map size={18} /> },
    { name: 'Portfolio', to: '/portfolio', icon: <FolderKanban size={18} /> },
    { name: 'Assessments', to: '/assessments', icon: <ShieldCheck size={18} /> },
    { name: 'AI Mentor', to: '/chatbot', icon: <MessageSquare size={18} /> },
  ];

  if (user && user.email.includes('admin')) {
      links.push({ name: 'Admin Panel', to: '/admin', icon: <FolderKanban size={18} /> });
  }
  
  return (
    <nav className="bg-slate-900 border-b border-slate-800 sticky top-0 z-50 shadow-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center text-white font-bold shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform">
              <Brain size={24} />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">AI Prep</span>
          </Link>
          
          <div className="hidden lg:flex items-center gap-1">
             {links.map(l => (
               <NavLink 
                 key={l.to} 
                 to={l.to} 
                 className={({isActive}) => `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${isActive ? 'bg-indigo-500/10 text-indigo-400' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}>
                 {l.icon} <span className="hidden xl:inline">{l.name}</span>
               </NavLink>
             ))}
          </div>

          <div className="flex items-center gap-6">
            <div className="text-sm text-slate-400 hidden sm:block">
              {user.email}
            </div>
            <button 
              onClick={handleLogout}
              className="text-slate-400 hover:text-red-400 transition-colors flex items-center gap-2 font-medium">
              <LogOut size={20} /> <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </div>
      
      {/* Mobile Nav scrollable */}
      <div className="lg:hidden bg-slate-950 border-t border-slate-800 overflow-x-auto">
        <div className="flex p-2 w-max space-x-2">
           {links.map(l => (
             <NavLink 
               key={l.to} 
               to={l.to} 
               className={({isActive}) => `flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border whitespace-nowrap ${isActive ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30' : 'text-slate-400 bg-slate-900 border-slate-800'}`}>
               {l.icon} {l.name}
             </NavLink>
           ))}
        </div>
      </div>
    </nav>
  );
}
