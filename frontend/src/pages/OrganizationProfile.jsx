import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/apiConfig";
import { useAuth } from "../hooks/useAuth";
import OrganizationLayout from "../components/organization/OrganizationLayout";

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
      .catch(() => setError("Impossible de charger le profil de l’organisation."))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setSuccess("");
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    const emailChanged =
      form.email.trim().toLowerCase() !== originalEmail.trim().toLowerCase();

    if (
      emailChanged &&
      !window.confirm(
        "Vous allez modifier votre adresse e-mail. Vous devrez vous reconnecter avec la nouvelle adresse. Continuer ?",
      )
    ) {
      return;
    }

    setSaving(true);
    try {
      const { data } = await api.put("/organisations/me", {
        ...form,
        email: form.email.trim().toLowerCase(),
      });

      if (data.email !== originalEmail) {
        window.alert(
          "Adresse e-mail modifiée avec succès. Reconnectez-vous avec votre nouvelle adresse.",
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
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Erreur lors de la modification.");
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "mt-2 w-full rounded-xl border border-violet-300/20 bg-white/[0.06] px-4 py-3 text-base text-white outline-none placeholder:text-slate-500 focus:border-violet-300 focus:ring-4 focus:ring-violet-300/15";

  return (
    <OrganizationLayout>
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <Link
          to="/dashboard/organization"
          className="text-sm font-semibold text-violet-300 hover:text-violet-200"
        >
          ← Retour au tableau de bord
        </Link>

        {loading ? (
          <div className="mt-6 h-72 animate-pulse rounded-3xl border border-violet-300/10 bg-[#151C32]" />
        ) : (
          <section className="mt-5 overflow-hidden rounded-3xl border border-violet-300/15 bg-[#151C32] shadow-2xl">
            <div className="h-28 bg-gradient-to-r from-violet-500/35 via-fuchsia-500/15 to-violet-300/20" />
            <div className="-mt-12 px-5 pb-7 sm:px-8">
              <div className="grid size-24 place-items-center rounded-2xl border-4 border-[#151C32] bg-gradient-to-br from-violet-400 to-fuchsia-500 text-3xl font-black text-[#0B1020]">
                {(form.nomOrganisation || "O").slice(0, 1).toUpperCase()}
              </div>
              <h1 className="mt-4 text-3xl font-black text-white">Profil de l’organisation</h1>
              <p className="mt-1 text-[#B6C2D9]">
                Consultez et mettez à jour les informations visibles de votre compte.
              </p>

              {success && (
                <p role="status" className="mt-5 rounded-xl border border-emerald-400/30 bg-emerald-400/10 p-3 text-emerald-200">
                  {success}
                </p>
              )}
              {error && (
                <p role="alert" className="mt-5 rounded-xl border border-red-400/30 bg-red-400/10 p-3 text-red-200">
                  {error}
                </p>
              )}

              <form onSubmit={handleSubmit} className="mt-6 grid gap-5 sm:grid-cols-2">
                {[
                  ["nomOrganisation", "Nom de l’organisation"],
                  ["contact", "Personne de contact"],
                  ["email", "Adresse e-mail"],
                  ["adresse", "Adresse"],
                  ["ville", "Ville"],
                ].map(([name, label]) => (
                  <label
                    key={name}
                    className={`text-sm font-semibold text-slate-200 ${name === "adresse" ? "sm:col-span-2" : ""}`}
                  >
                    {label}
                    <input
                      id={name}
                      name={name}
                      type={name === "email" ? "email" : "text"}
                      value={form[name]}
                      onChange={handleChange}
                      required={name === "nomOrganisation" || name === "email"}
                      disabled={saving}
                      className={inputClass}
                    />
                  </label>
                ))}
                <p className="sm:col-span-2 text-sm text-slate-400">
                  Toute modification d’adresse e-mail nécessite une nouvelle connexion.
                </p>
                <button
                  type="submit"
                  disabled={saving || !originalEmail}
                  className="sm:col-span-2 rounded-xl bg-violet-400 px-5 py-3 font-black text-[#0B1020] hover:bg-violet-300 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? "Enregistrement…" : "Enregistrer les modifications"}
                </button>
              </form>
            </div>
          </section>
        )}
      </div>
    </OrganizationLayout>
  );
};

export default OrganizationProfile;
