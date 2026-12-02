// src/components/auth/AuthLayout.jsx
// ─────────────────────────────────────────────────────────────
// Mise en page commune aux pages Connexion, Inscription et Mot de passe oublié.
// Évite de répéter le logo et la carte sur chaque page.
// ─────────────────────────────────────────────────────────────
import { Code2 } from 'lucide-react';

const AuthLayout = ({ title, children }) => (
  <div className="auth-page">
    <div className="auth-container">
      <div className="auth-header">
        <div className="auth-logo">
          <div className="auth-logo-icon">
            <Code2 size={22} strokeWidth={2.4} />
          </div>
          <span className="auth-logo-text">Dev<span>OnDeck</span></span>
        </div>
        <p className="auth-subtitle">La plateforme des développeurs et organisations</p>
      </div>

      <div className="auth-body">
        {title && <h2 className="auth-title">{title}</h2>}
        {children}
      </div>
    </div>
  </div>
);

export default AuthLayout;

