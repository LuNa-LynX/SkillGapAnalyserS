import React from 'react';
import { Outlet, Navigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LayoutDashboard, Users, Settings, LogOut } from 'lucide-react';

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();

  // Route protection checking!
  if (!user || user.role !== 'admin') {
    return <Navigate to="/login" replace />;
  }

  const navs = [
    { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { name: 'Student Management', path: '/admin/students', icon: Users },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex font-sans selection:bg-indigo-500/30">
      
      {/* Sidebar Component strictly for Admins */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col fixed inset-y-0 left-0">
        <div className="px-6 py-8 border-b border-slate-800 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
             <span className="font-bold text-white leading-none">AI</span>
          </div>
          <div>
            <h1 className="font-black text-white leading-tight">Admin Portal</h1>
            <p className="text-xs text-indigo-400 font-bold uppercase tracking-wider">Placement Board</p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {navs.map((n) => {
            const active = location.pathname === n.path || (n.path !== '/admin' && location.pathname.startsWith(n.path));
            const Icon = n.icon;
            
            return (
              <Link
                key={n.name}
                to={n.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-semibold text-sm outline-none
                  ${active 
                    ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 shadow-inner' 
                    : 'text-slate-400 hover:text-white hover:bg-slate-800 border-transparent border'}`}
              >
                <Icon size={18} className={active ? "text-indigo-400" : "text-slate-500"} />
                {n.name}
              </Link>
            )
          })}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="bg-slate-950 px-4 py-3 rounded-xl border border-slate-800 mb-3 text-xs">
            <div className="text-slate-400 mb-1">Logged in as</div>
            <div className="text-white font-bold truncate">{user.email}</div>
          </div>
          
          <button 
            onClick={logout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 hover:text-red-300 font-semibold text-sm transition-all border border-transparent hover:border-red-500/20"
          >
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 ml-64 p-8">
        <Outlet />
      </main>

    </div>
  );
}
