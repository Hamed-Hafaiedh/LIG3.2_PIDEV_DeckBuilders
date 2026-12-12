// src/App.jsx
// ─────────────────────────────────────────────────────────────
// Composant racine : configure le routage React Router v6
// et enveloppe l'app dans le AuthProvider (contexte global)
// ─────────────────────────────────────────────────────────────
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';

// Pages d'authentification
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import ForgotPassword from './pages/ForgotPassword';

// Dashboards (pages simples pour l'instant, à compléter)
import DeveloperDashboard from './pages/DeveloperDashboard';
import OrganizationDashboard from './pages/OrganizationDashboard';
import AdminDashboard from './pages/AdminDashboard';

function App() {
  return (
    // AuthProvider rend le contexte d'authentification disponible partout
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* ── Routes publiques ─────────────────────────────── */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          {/* ── Routes protégées Développeur ─────────────────── */}
          <Route element={<ProtectedRoute requiredRole="developer" />}>
            <Route path="/dashboard/developer" element={<DeveloperDashboard />} />
          </Route>

          {/* ── Routes protégées Organisation ────────────────── */}
          <Route element={<ProtectedRoute requiredRole="organization" />}>
            <Route path="/dashboard/organization" element={<OrganizationDashboard />} />
          </Route>

          {/* ── Routes protégées Administrateur ──────────────── */}
          <Route element={<ProtectedRoute requiredRole="admin" />}>
            <Route path="/dashboard/admin" element={<AdminDashboard />} />
          </Route>

          {/* ── Page non autorisée ────────────────────────────── */}
          <Route path="/unauthorized" element={
            <div style={{ textAlign: 'center', padding: '60px', fontFamily: 'var(--font-family)' }}>
              <h2 style={{ color: 'var(--color-primary)', marginBottom: '8px' }}>Accès non autorisé</h2>
              <p style={{ color: 'var(--color-text-light)' }}>Vous n'avez pas les droits pour accéder à cette page.</p>
            </div>
          } />

          {/* ── Redirection par défaut → Login ─────────────────── */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
