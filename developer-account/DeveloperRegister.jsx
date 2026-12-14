import React, { useState } from "react";
import "./DeveloperRegister.css";

/**
 * US-W01: Developer registration form (frontend).
 *
 * Props:
 * - onRegister(payload): optional async callback to the team's API/service.
 *   May return { user, token } (the created account / session).
 * - onRegistered({ user, token, demo }): called once the account is created,
 *   so the parent (DeveloperAccount) can open the signed-in developer space.
 * - onLoginClick(): optional navigation to the existing login screen.
 *
 * Without onRegister the form runs in demo mode: it validates, then opens a
 * local demo session. Nothing is sent or saved on a server.
 */
const EMPTY_FORM = {
  firstName: "", lastName: "", email: "", address: "", city: "",
  password: "", confirmPassword: "",
};

export default function DeveloperRegister({ onRegister, onRegistered, onLoginClick }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
    setNotice(null);
  }

  function validate() {
    const next = {};
    if (!form.firstName.trim()) next.firstName = "Le prénom est obligatoire.";
    if (!form.lastName.trim()) next.lastName = "Le nom est obligatoire.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = "Saisissez une adresse e-mail valide.";
    }
    if (!form.address.trim()) next.address = "L'adresse est obligatoire.";
    if (!form.city.trim()) next.city = "La ville est obligatoire.";
    if (form.password.length < 8) {
      next.password = "Le mot de passe doit contenir au moins 8 caractères.";
    }
    if (form.confirmPassword !== form.password) {
      next.confirmPassword = "Les mots de passe ne correspondent pas.";
    }
    return next;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    setNotice(null);
    if (Object.keys(validationErrors).length) return;

    // Role is fixed: this page is specifically for developer signup.
    const payload = {
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: form.email.trim(),
      address: form.address.trim(),
      city: form.city.trim(),
      password: form.password,
      role: "DEVELOPER",
    };

    // Session data never contains the password.
    const { password, ...publicUser } = payload;

    try {
      setIsSubmitting(true);
      if (typeof onRegister === "function") {
        const result = await onRegister(payload);
        onRegistered?.({
          user: result?.user ?? publicUser,
          token: result?.token ?? null,
        });
      } else {
        onRegistered?.({ user: { ...publicUser, demo: true }, token: null });
      }
    } catch (error) {
      setNotice({
        type: "error",
        text: error?.message || "Impossible de créer le compte. Réessayez.",
      });
      setIsSubmitting(false);
    }
  }

  const fields = [
    { name: "firstName", label: "Prénom", autoComplete: "given-name" },
    { name: "lastName", label: "Nom", autoComplete: "family-name" },
    { name: "email", label: "Adresse e-mail", type: "email", autoComplete: "email" },
    { name: "address", label: "Adresse", autoComplete: "street-address" },
    { name: "city", label: "Ville", autoComplete: "address-level2" },
    { name: "password", label: "Mot de passe", type: "password", autoComplete: "new-password" },
    { name: "confirmPassword", label: "Confirmer le mot de passe", type: "password", autoComplete: "new-password" },
  ];

  return (
    <main className="dw-register-page">
      <section className="dw-register-card" aria-labelledby="dw-register-title">
        <div className="dw-register-heading">
          <span className="dw-register-eyebrow">DEVONDECK</span>
          <h1 id="dw-register-title">Créer un compte développeur</h1>
          <p>Rejoignez la plateforme et créez votre espace développeur.</p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="dw-register-grid">
            {fields.map((field) => (
              <div className="dw-register-field" key={field.name}>
                <label htmlFor={`dw-${field.name}`}>{field.label}</label>
                <input
                  id={`dw-${field.name}`}
                  name={field.name}
                  type={field.type || "text"}
                  autoComplete={field.autoComplete}
                  value={form[field.name]}
                  onChange={updateField}
                  aria-invalid={Boolean(errors[field.name])}
                  aria-describedby={errors[field.name] ? `dw-${field.name}-error` : undefined}
                />
                {errors[field.name] && (
                  <span className="dw-register-error" id={`dw-${field.name}-error`}>
                    {errors[field.name]}
                  </span>
                )}
              </div>
            ))}
          </div>

          <div className="dw-register-role">
            <span>Type de compte</span>
            <strong>Développeur</strong>
          </div>

          {notice && (
            <div className={`dw-register-notice ${notice.type}`} role="status">
              {notice.text}
            </div>
          )}

          <button className="dw-register-submit" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Création en cours..." : "Créer mon compte"}
          </button>
        </form>

        <p className="dw-register-login">
          Vous avez déjà un compte ?{" "}
          <button type="button" onClick={onLoginClick} disabled={!onLoginClick}>
            Se connecter
          </button>
        </p>
      </section>
    </main>
  );
}
