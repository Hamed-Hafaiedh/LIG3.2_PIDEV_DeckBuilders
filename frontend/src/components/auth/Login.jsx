// src/components/auth/Login.jsx
// ─────────────────────────────────────────────────────────────
// Page de connexion DevOnDeck
// ─────────────────────────────────────────────────────────────
import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { getApiErrorMessage } from '../../api/apiConfig';
import { validateCredentials } from '../../utils/validation';
import AuthLayout from './AuthLayout';
import { InputField, PasswordField } from '../common/FormFields';

// Redirection selon le rôle retourné par le backend
const ROLE_ROUTES = {
  developer: '/dashboard/developer',
  organization: '/dashboard/organization',
  admin: '/dashboard/admin',
};

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  const successMessage = location.state?.successMessage ?? '';

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
    if (apiError) setApiError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateCredentials(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    setApiError('');
    try {
      const data = await login(formData.email, formData.password);
      navigate(ROLE_ROUTES[data.user?.role] || '/');
    } catch (err) {
      setApiError(getApiErrorMessage(err, 'Identifiants incorrects. Veuillez réessayer.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Connexion">
      {successMessage && (
        <div className="alert alert-success" role="status">
          <CheckCircle2 size={18} style={{ flexShrink: 0 }} aria-hidden="true" />
          <span>{successMessage}</span>
        </div>
      )}

      {apiError && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={18} style={{ flexShrink: 0 }} aria-hidden="true" />
          <span>{apiError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <InputField
          id="email"
          name="email"
          type="email"
          label="Adresse e-mail"
          icon={Mail}
          value={formData.email}
          onChange={handleChange}
          error={errors.email}
          placeholder="votre@email.com"
          autoComplete="email"
        />

        <PasswordField
          id="password"
          name="password"
          label="Mot de passe"
          value={formData.password}
          onChange={handleChange}
          error={errors.password}
          placeholder="••••••••"
          autoComplete="current-password"
        />

        <div style={{ textAlign: 'right', marginBottom: '20px', marginTop: '-8px' }}>
          <Link to="/forgot-password" style={{ fontSize: '13px' }}>
            Mot de passe oublié ?
          </Link>
        </div>

        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? <><div className="spinner" aria-hidden="true" /> Connexion en cours…</> : 'Se connecter'}
        </button>
      </form>

      <div className="auth-footer-links">
        Pas encore de compte ? <Link to="/register">Créer un compte</Link>
      </div>
    </AuthLayout>
  );
};

export default Login;
