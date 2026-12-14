import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import MyProjectsPage from './pages/MyProjectsPage';
import ProjectOverviewPage from './pages/ProjectOverviewPage';
import ApiTestingPage from './pages/ApiTestingPage';
import SoftwareArchitecturePage from './pages/SoftwareArchitecturePage';
import SimulationsPage from './pages/SimulationsPage';
import ProjectHistoryPage from './pages/ProjectHistoryPage';
import UserProfilePage from './pages/UserProfilePage';
import SettingsPage from './pages/SettingsPage';
import IntegrationsPage from './pages/IntegrationsPage';

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen bg-deep-navy text-text-secondary flex items-center justify-center">
        Loading Chronos...
      </div>
    );
  }
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

function PublicOnlyRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return null;
  return isAuthenticated ? <Navigate to="/projects" replace /> : children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<PublicOnlyRoute><LoginPage /></PublicOnlyRoute>} />
          <Route path="/register" element={<PublicOnlyRoute><RegisterPage /></PublicOnlyRoute>} />

          <Route path="/projects" element={<ProtectedRoute><MyProjectsPage /></ProtectedRoute>} />
          <Route path="/projects/:projectId/overview" element={<ProtectedRoute><ProjectOverviewPage /></ProtectedRoute>} />
          <Route path="/projects/:projectId/api-testing" element={<ProtectedRoute><ApiTestingPage /></ProtectedRoute>} />
          <Route path="/projects/:projectId/architecture" element={<ProtectedRoute><SoftwareArchitecturePage /></ProtectedRoute>} />
          <Route path="/projects/:projectId/simulations" element={<ProtectedRoute><SimulationsPage /></ProtectedRoute>} />
          <Route path="/projects/:projectId/history" element={<ProtectedRoute><ProjectHistoryPage /></ProtectedRoute>} />

          <Route path="/profile" element={<ProtectedRoute><UserProfilePage /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
          <Route path="/integrations" element={<ProtectedRoute><IntegrationsPage /></ProtectedRoute>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
