import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/layout/Navbar';
import Login from './pages/auth/Login';
import ResetPassword from './pages/auth/ResetPassword';

// Student Pages
import Dashboard from './pages/student/Dashboard';
import ResumeBuilder from './pages/student/ResumeBuilder';
import GoalDetection from './pages/student/GoalDetection';
import SkillGapAnalyzer from './pages/student/SkillGapAnalyzer';
import Roadmap from './pages/student/Roadmap';
import Portfolio from './pages/student/Portfolio';
import Assessments from './pages/student/Assessments';
import Chatbot from './pages/student/Chatbot';

// Admin Pages
import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminStudentsList from './pages/admin/AdminStudentsList';
import AdminStudentDetail from './pages/admin/AdminStudentDetail';

import './styles.css';

const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const { user } = useAuth();
  
  if (!user) return <Navigate to="/login" />;
  
  if (requireAdmin && user.role !== 'admin') {
    return <Navigate to="/" />; // Redirect students away from admin
  }
  
  if (!requireAdmin && user.role === 'admin') {
    return <Navigate to="/admin" />; // Redirect admins away from student dashboard
  }

  return children;
};

// Layout specifically for students
const StudentLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500/30">
      <Navbar />
      <main className="container mx-auto px-4 py-8">
        {children}
      </main>
    </div>
  );
};

// Layout for Auth (Login/Reset)
const AuthLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500/30 overflow-auto">
      <main className="container mx-auto px-4 py-8">
        {children}
      </main>
    </div>
  );
};


const AppRoutes = () => {
  const { user } = useAuth();
  
  return (
    <Router>
      <Routes>
        {/* Auth Routes */}
        <Route path="/login" element={user ? (user.role === 'admin' ? <Navigate to="/admin" /> : <Navigate to="/" />) : <AuthLayout><Login /></AuthLayout>} />
        <Route path="/reset-password" element={user ? <Navigate to="/" /> : <AuthLayout><ResetPassword /></AuthLayout>} />

        {/* Student Routes */}
        <Route path="/" element={<ProtectedRoute><StudentLayout><Dashboard /></StudentLayout></ProtectedRoute>} />
        <Route path="/resume" element={<ProtectedRoute><StudentLayout><ResumeBuilder /></StudentLayout></ProtectedRoute>} />
        <Route path="/goals" element={<ProtectedRoute><StudentLayout><GoalDetection /></StudentLayout></ProtectedRoute>} />
        <Route path="/analysis" element={<ProtectedRoute><StudentLayout><SkillGapAnalyzer /></StudentLayout></ProtectedRoute>} />
        <Route path="/roadmap" element={<ProtectedRoute><StudentLayout><Roadmap /></StudentLayout></ProtectedRoute>} />
        <Route path="/portfolio" element={<ProtectedRoute><StudentLayout><Portfolio /></StudentLayout></ProtectedRoute>} />
        <Route path="/assessments" element={<ProtectedRoute><StudentLayout><Assessments /></StudentLayout></ProtectedRoute>} />
        <Route path="/chatbot" element={<ProtectedRoute><StudentLayout><Chatbot /></StudentLayout></ProtectedRoute>} />

        {/* Admin Routes */}
        <Route path="/admin" element={<ProtectedRoute requireAdmin={true}><AdminLayout /></ProtectedRoute>}>
          <Route index element={<AdminDashboard />} />
          <Route path="students" element={<AdminStudentsList />} />
          <Route path="student/:id" element={<AdminStudentDetail />} />
        </Route>

        {/* Fallback Catch-all Route for 404s */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}