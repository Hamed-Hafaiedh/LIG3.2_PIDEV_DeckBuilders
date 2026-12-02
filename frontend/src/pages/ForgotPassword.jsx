// src/pages/ForgotPassword.jsx
// ─────────────────────────────────────────────────────────────
// Page "Mot de passe oublié"
// ─────────────────────────────────────────────────────────────
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, AlertCircle, CheckCircle2, ArrowLeft } from 'lucide-react';
import api, { getApiErrorMessage } from '../api/apiConfig';
import { isValidEmail } from '../utils/validation';
import AuthLayout from '../components/auth/AuthLayout';
import { InputField } from '../components/common/FormFields';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) { setError("L'adresse e-mail est requise."); return; }
    if (!isValidEmail(email)) { setError("Format d'e-mail invalide."); return; }

    setLoading(true);
    setError('');
    try {
      await api.post('/auth/forgot-password', { email });
      setSuccess('Un e-mail de réinitialisation a été envoyé si ce compte existe.');
      setEmail('');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Une erreur est survenue. Réessayez.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Mot de passe oublié">
      <p style={{ textAlign: 'center', color: 'var(--color-text-light)', fontSize: '14px', marginBottom: '24px' }}>
        Entrez votre e-mail pour recevoir un lien de réinitialisation.
      </p>

      {success && (
        <div className="alert alert-success" role="status">
          <CheckCircle2 size={18} style={{ flexShrink: 0 }} aria-hidden="true" />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={18} style={{ flexShrink: 0 }} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {!success && (
        <form onSubmit={handleSubmit} noValidate>
          <InputField
            id="forgot-email"
            name="email"
            type="email"
            label="Adresse e-mail"
            icon={Mail}
            value={email}
            onChange={(e) => { setEmail(e.target.value); setError(''); }}
            error={error}
            placeholder="votre@email.com"
            autoComplete="email"
          />

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? <><div className="spinner" aria-hidden="true" /> Envoi en cours…</> : 'Envoyer le lien'}
          </button>
        </form>
      )}

      <div className="auth-footer-links">
        <Link to="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
          <ArrowLeft size={14} aria-hidden="true" />
          Retour à la connexion
        </Link>
      </div>
    </AuthLayout>
  );
};

export default ForgotPassword;
