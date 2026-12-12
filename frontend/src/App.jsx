import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';

import Login from './components/auth/Login';
import Register from './components/auth/Register';
import ForgotPassword from './pages/ForgotPassword';

import DeveloperDashboard from './pages/DeveloperDashboard';
import DeveloperProfileCreate from './pages/DeveloperProfileCreate';
import OrganizationDashboard from './pages/OrganizationDashboard';
import AdminDashboard from './pages/AdminDashboard';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          {/* Routes protégées Développeur */}
          <Route element={<ProtectedRoute requiredRole="developer" />}>
            <Route path="/dashboard/developer" element={<DeveloperDashboard />} />
            <Route path="/developer/profile/create" element={<DeveloperProfileCreate />} />
          </Route>

          {/* Routes protégées Organisation */}
          <Route element={<ProtectedRoute requiredRole="organization" />}>
            <Route path="/dashboard/organization" element={<OrganizationDashboard />} />
          </Route>

          {/* Routes protégées Administrateur */}
          <Route element={<ProtectedRoute requiredRole="admin" />}>
            <Route path="/dashboard/admin" element={<AdminDashboard />} />
          </Route>

          <Route
            path="/unauthorized"
            element={
              <div style={{ textAlign: 'center', padding: '60px', fontFamily: 'var(--font-family)' }}>
                <h2 style={{ color: 'var(--color-primary)', marginBottom: '8px' }}>Accès non autorisé</h2>
                <p style={{ color: 'var(--color-text-light)' }}>
                  Vous n'avez pas les droits pour accéder à cette page.
                </p>
              </div>
            }
          />

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;