import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/apiConfig";
import { useAuth } from "../hooks/useAuth";

const OrganizationProfile = () => {
  const { updateCurrentUser, logout } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    nomOrganisation: "",
    contact: "",
    email: "",
    adresse: "",
    ville: "",
  });

  const [originalEmail, setOriginalEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/organisations/me")
      .then(({ data }) => {
        setForm({
          nomOrganisation: data.nomOrganisation || "",
          contact: data.contact || "",
          email: data.email || "",
          adresse: data.adresse || "",
          ville: data.ville || "",
        });

        setOriginalEmail(data.email || "");
      })
      .catch(() => {
        setError("Impossible de charger le profil.");
      })
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });

    setSuccess("");
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const emailChanged =
      form.email.trim().toLowerCase() !==
      originalEmail.trim().toLowerCase();

    if (emailChanged) {
      const confirmed = window.confirm(
        "Vous allez modifier votre adresse e-mail. " +
          "Vous devrez vous reconnecter avec la nouvelle adresse. Continuer ?"
      );

      if (!confirmed) return;
    }

    setSaving(true);

    try {
      const { data } = await api.put(
        "/organisations/me",
        {
          ...form,
          email: form.email.trim().toLowerCase(),
        }
      );

      if (data.email !== originalEmail) {
        window.alert(
          "Adresse e-mail modifiée avec succès. " +
            "Reconnectez-vous avec votre nouvelle adresse."
        );

        await logout();
        navigate("/login", { replace: true });
        return;
      }

      updateCurrentUser({
        nom: data.nomOrganisation,
        contact: data.contact,
        email: data.email,
        adresse: data.adresse,
        ville: data.ville,
      });

      setForm({
        nomOrganisation: data.nomOrganisation || "",
        contact: data.contact || "",
        email: data.email || "",
        adresse: data.adresse || "",
        ville: data.ville || "",
      });

      setSuccess("Profil modifié avec succès.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Erreur lors de la modification."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="p-8">Chargement...</p>;
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-2xl rounded-2xl bg-white p-8 shadow">
        <Link
          to="/dashboard/organization"
          className="text-sm font-semibold text-brand-800"
        >
          ← Retour au tableau de bord
        </Link>

        <h1 className="mb-6 mt-4 text-2xl font-bold text-brand-900">
          Modifier mon compte
        </h1>

        {success && (
          <p className="mb-4 rounded-lg bg-green-100 p-3 text-green-700">
            {success}
          </p>
        )}

        {error && (
          <p className="mb-4 rounded-lg bg-red-100 p-3 text-red-700">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {[
            ["nomOrganisation", "Nom de l'organisation"],
            ["contact", "Contact"],
            ["email", "Adresse e-mail"],
            ["adresse", "Adresse"],
            ["ville", "Ville"],
          ].map(([name, label]) => (
            <div key={name}>
              <label
                htmlFor={name}
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                {label}
              </label>

              <input
                id={name}
                name={name}
                type={name === "email" ? "email" : "text"}
                value={form[name]}
                onChange={handleChange}
                required={
                  name === "nomOrganisation" ||
                  name === "email"
                }
                disabled={saving}
                className="w-full rounded-xl border border-slate-300 bg-white p-3"
              />

              {name === "email" && (
                <p className="mt-2 text-xs text-slate-500">
                  La modification de votre adresse e-mail
                  nécessite une nouvelle connexion.
                </p>
              )}
            </div>
          ))}

          <button
            type="submit"
            disabled={saving || !originalEmail}
            className="w-full rounded-xl bg-brand-800 p-3 font-bold text-white disabled:opacity-50"
          >
            {saving
              ? "Enregistrement..."
              : "Enregistrer les modifications"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default OrganizationProfile;