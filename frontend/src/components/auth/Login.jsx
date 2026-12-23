import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Mail } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { getApiErrorMessage } from "../../api/apiConfig";
import { validateCredentials } from "../../utils/validation";
import Alert from "../common/Alert";
import AuthLayout from "./AuthLayout";
import { InputField, PasswordField } from "../common/FormFields";

const ROLE_ROUTES = {
  developer: "/dashboard/developer",
  organization: "/dashboard/organization",
  admin: "/dashboard/admin",
};

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = ({ target: { name, value } }) => {
    setFormData((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: "" }));
    setApiError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validateCredentials(formData);
    if (Object.keys(validationErrors).length) {
      setErrors(validationErrors);
      return;
    }
    setLoading(true);
    setApiError("");
    try {
      const data = await login(formData.email, formData.password);
      navigate(ROLE_ROUTES[data.user?.role] || "/unauthorized", {
        replace: true,
      });
    } catch (error) {
      setApiError(
        getApiErrorMessage(
          error,
          "Identifiants incorrects. Veuillez réessayer.",
        ),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Connexion">
      {location.state?.successMessage && (
        <Alert type="success">{location.state.successMessage}</Alert>
      )}
      {apiError && <Alert>{apiError}</Alert>}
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
          placeholder="Votre mot de passe"
          autoComplete="current-password"
        />
        <div className="mb-5 text-right">
          <Link
            className="text-sm font-semibold text-cyan-300 hover:text-cyan-200 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
            to="/forgot-password"
          >
            Mot de passe oublié ?
          </Link>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="devondeck-submit flex w-full items-center justify-center rounded-xl px-4 py-3.5 font-bold text-white shadow-lg transition duration-200 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-4 focus-visible:ring-cyan-300/60 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Connexion en cours…" : "Se connecter"}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-300">
        Votre prochaine collaboration commence ici.{" "}
        <Link
          className="font-bold text-cyan-300 hover:text-cyan-200 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
          to="/register"
        >
          Créer un compte
        </Link>
      </p>
    </AuthLayout>
  );
};

export default Login;
