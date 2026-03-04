import { useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import DashboardPage from './components/DashboardPage';
import LoginPage from './components/LoginPage';
import ProtectedRoute from './components/ProtectedRoute';
import ResetPasswordPage from './components/ResetPasswordPage';

export default function App() {
  const [showPreloader, setShowPreloader] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setShowPreloader(false), 700);
    return () => window.clearTimeout(timer);
  }, []);

  if (showPreloader) {
    return (
      <div className="app-preloader">
        <div className="spinner-border text-primary" role="status" />
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/" element={<LoginPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
