// src/pages/DeveloperDashboard.jsx
// ─────────────────────────────────────────────────────────────
// Tableau de bord du Développeur (page protégée)
// ─────────────────────────────────────────────────────────────
import { useNavigate } from 'react-router-dom';
import { Code2, User, LogOut } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const DeveloperDashboard = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--color-bg)',
      fontFamily: 'var(--font-family)',
    }}>
      {/* Barre de navigation */}
      <nav style={{
        background: 'var(--color-primary)',
        color: 'white',
        padding: '16px 32px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <span style={{ fontWeight: 800, fontSize: '20px', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
          <Code2 size={22} color="#00d4ff" aria-hidden="true" />
          <span>Dev<span style={{ color: '#00d4ff' }}>OnDeck</span></span>
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <span style={{ fontSize: '14px', opacity: 0.9, display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <User size={16} aria-hidden="true" />
            {currentUser?.prenom} {currentUser?.nom}
          </span>
          <button
            onClick={handleLogout}
            style={{
              background: 'rgba(255,255,255,0.12)',
              border: '1px solid rgba(255,255,255,0.28)',
              color: 'white',
              padding: '8px 14px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '13px',
              fontWeight: 600,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <LogOut size={15} aria-hidden="true" />
            Déconnexion
          </button>
        </div>
      </nav>

      {/* Contenu */}
      <main style={{ padding: '48px 32px', textAlign: 'center' }}>
        <h1 style={{ color: 'var(--color-primary)', fontSize: '28px', marginBottom: '12px' }}>
          Bienvenue, {currentUser?.prenom}
        </h1>
        <p style={{ color: 'var(--color-text-light)', fontSize: '16px' }}>
          Votre espace développeur est prêt.
        </p>
        <div style={{
          padding: '24px',
          background: 'white',
          borderRadius: '12px',
          boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
          maxWidth: '480px',
          margin: '32px auto 0',
          textAlign: 'left',
        }}>
          <h3 style={{ color: 'var(--color-primary)', marginBottom: '12px' }}>Vos informations</h3>
          <p><strong>Rôle :</strong> {currentUser?.role}</p>
          <p><strong>E-mail :</strong> {currentUser?.email}</p>
        </div>
      </main>
    </div>
  );
};

export default DeveloperDashboard;
