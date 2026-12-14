import { useState } from "react";
import { ArrowLeft, Mail } from "lucide-react";
import { Link } from "react-router-dom";
import api, { getApiErrorMessage } from "../api/apiConfig";
import { isValidEmail } from "../utils/validation";
import Alert from "../components/common/Alert";
import AuthLayout from "../components/auth/AuthLayout";
import { InputField } from "../components/common/FormFields";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!email.trim()) {
      setError("L'adresse e-mail est requise.");
      return;
    }
    if (!isValidEmail(email)) {
      setError("Format d'e-mail invalide.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await api.post("/auth/forgot-password", { email });
      setSuccess(
        "Un e-mail de réinitialisation a été envoyé si ce compte existe.",
      );
      setEmail("");
    } catch (requestError) {
      setError(
        getApiErrorMessage(requestError, "Une erreur est survenue. Réessayez."),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Mot de passe oublié">
      <p className="mb-6 text-center text-sm text-slate-500">
        Entrez votre e-mail pour recevoir un lien de réinitialisation.
      </p>
      {success && <Alert type="success">{success}</Alert>}
      {error && <Alert>{error}</Alert>}
      {!success && (
        <form onSubmit={handleSubmit} noValidate>
          <InputField
            id="forgot-email"
            name="email"
            type="email"
            label="Adresse e-mail"
            icon={Mail}
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setError("");
            }}
            error={error}
            placeholder="votre@email.com"
            autoComplete="email"
          />
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center rounded-xl bg-brand-800 px-4 py-3.5 font-bold text-white transition hover:bg-brand-700 disabled:opacity-60"
          >
            {loading ? "Envoi en cours…" : "Envoyer le lien"}
          </button>
        </form>
      )}
      <div className="mt-6 text-center">
        <Link
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-800 hover:text-accent-dark hover:underline"
          to="/login"
        >
          <ArrowLeft size={15} />
          Retour à la connexion
        </Link>
      </div>
    </AuthLayout>
  );
};

export default ForgotPassword;
