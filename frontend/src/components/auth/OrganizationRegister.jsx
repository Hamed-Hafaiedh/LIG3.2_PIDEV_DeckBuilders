import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Building,
  Building2,
  Mail,
  MapPin,
  User,
} from "lucide-react";
import authService from "../../services/authService";
import { getApiErrorMessage } from "../../api/apiConfig";
import { validateCredentials } from "../../utils/validation";
import Alert from "../common/Alert";
import { InputField, PasswordField } from "../common/FormFields";

const OrganizationRegister = ({ onBack }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    nom: "",
    contact: "",
    adresse: "",
    ville: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = ({ target: { name, value } }) => {
    setFormData((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: "" }));
    setApiError("");
  };

  const validate = () => {
    const nextErrors = validateCredentials(formData, true);
    if (!formData.nom.trim())
      nextErrors.nom = "Le nom de l'organisation est requis.";
    if (!formData.contact.trim()) nextErrors.contact = "Le contact est requis.";
    if (!formData.adresse.trim()) nextErrors.adresse = "L'adresse est requise.";
    if (!formData.ville.trim()) nextErrors.ville = "La ville est requise.";
    return nextErrors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = validate();
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }
    setLoading(true);
    try {
      const { confirmPassword: _confirmPassword, ...data } = formData;
      await authService.registerOrganization(data);
      navigate("/login", {
        state: {
          successMessage: "Organisation créée avec succès. Connectez-vous.",
        },
      });
    } catch (error) {
      setApiError(
        getApiErrorMessage(
          error,
          "Une erreur est survenue lors de l'inscription.",
        ),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      {apiError && <Alert>{apiError}</Alert>}
      <InputField
        id="org-nom"
        name="nom"
        label="Nom de l'organisation *"
        icon={Building2}
        value={formData.nom}
        onChange={handleChange}
        error={errors.nom}
        placeholder="DevOnDeck"
      />
      <InputField
        id="org-contact"
        name="contact"
        label="Personne de contact *"
        icon={User}
        value={formData.contact}
        onChange={handleChange}
        error={errors.contact}
        placeholder="Amira Ben Salah"
      />
      <div className="grid gap-x-4 sm:grid-cols-2">
        <InputField
          id="org-adresse"
          name="adresse"
          label="Adresse *"
          icon={MapPin}
          value={formData.adresse}
          onChange={handleChange}
          error={errors.adresse}
          placeholder="Avenue Habib Bourguiba"
        />
        <InputField
          id="org-ville"
          name="ville"
          label="Ville *"
          icon={Building}
          value={formData.ville}
          onChange={handleChange}
          error={errors.ville}
          placeholder="Tunis"
        />
      </div>
      <InputField
        id="org-email"
        name="email"
        type="email"
        label="E-mail professionnel *"
        icon={Mail}
        value={formData.email}
        onChange={handleChange}
        error={errors.email}
        placeholder="contact@devondeck.tn"
        autoComplete="email"
      />
      <PasswordField
        id="org-password"
        name="password"
        label="Mot de passe *"
        value={formData.password}
        onChange={handleChange}
        error={errors.password}
        placeholder="Minimum 6 caractères"
        autoComplete="new-password"
      />
      <PasswordField
        id="org-confirmPassword"
        name="confirmPassword"
        label="Confirmer le mot de passe *"
        value={formData.confirmPassword}
        onChange={handleChange}
        error={errors.confirmPassword}
        placeholder="Répétez le mot de passe"
        autoComplete="new-password"
      />
      <button
        type="submit"
        disabled={loading}
        className="mt-2 flex w-full items-center justify-center rounded-xl bg-brand-800 px-4 py-3.5 font-bold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Création en cours…" : "Créer mon compte organisation"}
      </button>
      <button
        type="button"
        onClick={onBack}
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:border-brand-800 hover:text-brand-800"
      >
        <ArrowLeft size={16} />
        Retour
      </button>
    </form>
  );
};

export default OrganizationRegister;
