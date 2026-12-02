// src/utils/validation.js
// ─────────────────────────────────────────────────────────────
// Fonctions simples de validation pour les formulaires.
// ─────────────────────────────────────────────────────────────

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const isValidEmail = (email) => EMAIL_REGEX.test(email.trim());

// Valide les champs communs (email, mot de passe, confirmation)
export const validateCredentials = ({ email, password, confirmPassword }, checkConfirm = false) => {
  const errors = {};

  if (!email.trim()) {
    errors.email = "L'adresse e-mail est requise.";
  } else if (!isValidEmail(email)) {
    errors.email = "Format d'e-mail invalide.";
  }

  if (!password) {
    errors.password = 'Le mot de passe est requis.';
  } else if (password.length < 6) {
    errors.password = 'Minimum 6 caractères.';
  }

  if (checkConfirm) {
    if (!confirmPassword) {
      errors.confirmPassword = 'Veuillez confirmer le mot de passe.';
    } else if (password !== confirmPassword) {
      errors.confirmPassword = 'Les mots de passe ne correspondent pas.';
    }
  }

  return errors;
};

