// src/components/common/FormFields.jsx
// ─────────────────────────────────────────────────────────────
// Champs de formulaire réutilisables (texte/email et mot de passe).
// ─────────────────────────────────────────────────────────────
import { useState } from 'react';
import { Lock, Eye, EyeOff, AlertCircle } from 'lucide-react';

// Champ texte ou e-mail avec icône et message d'erreur
export const InputField = ({ id, name, label, icon: Icon, value, onChange, error, placeholder, type = 'text', autoComplete }) => (
  <div className="form-group">
    <label className="form-label" htmlFor={id}>{label}</label>
    <div className="form-input-wrapper">
      <span className="form-input-icon" aria-hidden="true">
        <Icon size={16} />
      </span>
      <input
        id={id}
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        className={`form-input ${error ? 'error' : ''}`}
        placeholder={placeholder}
        autoComplete={autoComplete}
      />
    </div>
    {error && (
      <span className="field-error" role="alert">
        <AlertCircle size={13} aria-hidden="true" />
        {error}
      </span>
    )}
  </div>
);

// Champ mot de passe avec bouton afficher/masquer
export const PasswordField = ({ id, name, label, value, onChange, error, placeholder, autoComplete }) => {
  const [show, setShow] = useState(false);

  return (
    <div className="form-group">
      <label className="form-label" htmlFor={id}>{label}</label>
      <div className="form-input-wrapper">
        <span className="form-input-icon" aria-hidden="true">
          <Lock size={16} />
        </span>
        <input
          id={id}
          type={show ? 'text' : 'password'}
          name={name}
          value={value}
          onChange={onChange}
          className={`form-input ${error ? 'error' : ''}`}
          placeholder={placeholder}
          autoComplete={autoComplete}
        />
        <button
          type="button"
          className="password-toggle"
          onClick={() => setShow((v) => !v)}
          aria-label={show ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
        >
          {show ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </div>
      {error && (
        <span className="field-error" role="alert">
          <AlertCircle size={13} aria-hidden="true" />
          {error}
        </span>
      )}
    </div>
  );
};

