const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 6;

const text = (value) => (typeof value === "string" ? value.trim() : "");

export const isValidEmail = (email) => EMAIL_PATTERN.test(text(email));

export const validateCredentials = (
  formData = {},
  checkPasswordConfirmation = false,
) => {
  const { email, password, confirmPassword } = formData;
  const errors = {};

  if (!text(email)) {
    errors.email = "L'adresse e-mail est requise.";
  } else if (!isValidEmail(email)) {
    errors.email = "Format d'e-mail invalide.";
  }

  if (!password) {
    errors.password = "Le mot de passe est requis.";
  } else if (password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Minimum ${MIN_PASSWORD_LENGTH} caractères.`;
  }

  if (checkPasswordConfirmation) {
    if (!confirmPassword) {
      errors.confirmPassword = "Veuillez confirmer le mot de passe.";
    } else if (password !== confirmPassword) {
      errors.confirmPassword = "Les mots de passe ne correspondent pas.";
    }
  }

  return errors;
};
