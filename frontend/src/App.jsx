import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { ToastBanner } from './components/ToastBanner';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AdminDashboard } from './pages/AdminDashboard';
import { AuthPage } from './pages/AuthPage';
import { LandingCatalog } from './pages/LandingCatalog';
import { StaffDashboard } from './pages/StaffDashboard';
import { UserPortal } from './pages/UserPortal';

function ProtectedRoute({ allowedRoles, children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-lib-primary" />
      </div>
    );
  }
  if (!user) return <Navigate to="/auth" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const fallback = user.role === 'ADMIN' ? '/admin' : user.role === 'STAFF' ? '/staff' : '/portal';
    return <Navigate to={fallback} replace />;
  }
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="d-flex flex-column min-vh-100">
          <Navbar />
          <main className="flex-grow-1">
            <Routes>
              <Route path="/" element={<LandingCatalog />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/staff"
                element={
                  <ProtectedRoute allowedRoles={['STAFF', 'ADMIN']}>
                    <StaffDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/portal"
                element={
                  <ProtectedRoute allowedRoles={['USER']}>
                    <UserPortal />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>

          <footer className="py-4 border-top bg-white mt-5 no-print">
            <div className="container d-flex flex-wrap justify-content-between align-items-center gap-2 small text-muted">
              <span>
                <strong className="font-serif text-dark">Athenaeum</strong> · Online Library Management System
              </span>
              <span>Built by - Arshia M Ali · 2026</span>
            </div>
          </footer>
          <ToastBanner />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
