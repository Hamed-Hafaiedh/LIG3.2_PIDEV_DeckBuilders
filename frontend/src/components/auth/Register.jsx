// src/components/auth/Register.jsx
// ─────────────────────────────────────────────────────────────
// Page d'inscription : choix entre Développeur et Organisation
// ─────────────────────────────────────────────────────────────
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Terminal, Building2 } from 'lucide-react';
import AuthLayout from './AuthLayout';
import DeveloperRegister from './DeveloperRegister';
import OrganizationRegister from './OrganizationRegister';

const Register = () => {
  const [selectedType, setSelectedType] = useState(null);

  return (
    <AuthLayout>
      {!selectedType ? (
        <>
          <h2 className="auth-title">Créer un compte</h2>
          <p style={{ textAlign: 'center', color: 'var(--color-text-light)', fontSize: '14px', marginBottom: '24px' }}>
            Choisissez votre type de compte pour commencer
          </p>

          <div className="account-type-selector">
            <button className="account-type-btn" onClick={() => setSelectedType('developer')} type="button">
              <Terminal size={28} strokeWidth={1.8} style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
              <span>Développeur</span>
              <span style={{ fontSize: '11px', color: 'var(--color-text-light)', fontWeight: 400 }}>
                Trouvez des missions
              </span>
            </button>

            <button className="account-type-btn" onClick={() => setSelectedType('organization')} type="button">
              <Building2 size={28} strokeWidth={1.8} style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
              <span>Organisation</span>
              <span style={{ fontSize: '11px', color: 'var(--color-text-light)', fontWeight: 400 }}>
                Recrutez des talents
              </span>
            </button>
          </div>
        </>
      ) : selectedType === 'developer' ? (
        <>
          <h2 className="auth-title" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            <Terminal size={20} aria-hidden="true" />
            Compte Développeur
          </h2>
          <DeveloperRegister onBack={() => setSelectedType(null)} />
        </>
      ) : (
        <>
          <h2 className="auth-title" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            <Building2 size={20} aria-hidden="true" />
            Compte Organisation
          </h2>
          <OrganizationRegister onBack={() => setSelectedType(null)} />
        </>
      )}

      <div className="auth-footer-links">
        Déjà un compte ? <Link to="/login">Se connecter</Link>
      </div>
    </AuthLayout>
  );
};

export default Register;
