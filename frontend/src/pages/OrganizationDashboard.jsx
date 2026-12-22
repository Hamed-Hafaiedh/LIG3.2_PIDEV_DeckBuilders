import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BriefcaseBusiness,
  Building2,
  ClipboardList,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import organizationService from "../services/organizationService";
import { getApiErrorMessage } from "../api/apiConfig";
import Alert from "../components/common/Alert";
import DashboardLayout from "../components/common/DashboardLayout";
import { useAuth } from "../hooks/useAuth";

const unwrap = (data, key) => (Array.isArray(data) ? data : data?.[key] || []);
const newRequirement = () => ({
  localId: Date.now() + Math.random(),
  competenceId: "",
  statut: "OBLIGATOIRE",
});

const OrganizationDashboard = () => {
  const { currentUser } = useAuth();
  const [skills, setSkills] = useState([]);
  const [postes, setPostes] = useState([]);
  const [form, setForm] = useState({
    titre: "",
    description: "",
    exigences: [newRequirement()],
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [skillsResponse, postesResponse] = await Promise.all([
          organizationService.getSkills(),
          organizationService.getPostes(),
        ]);
        setSkills(unwrap(skillsResponse, "skills"));
        setPostes(unwrap(postesResponse, "postes"));
      } catch (error) {
        setMessage({
          text: getApiErrorMessage(error, "Impossible de charger vos postes."),
        });
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const getSkillName = (skillId) => {
    const skill = skills.find((item) => item.id === skillId);
    return skill ? skill.name : "Compétence";
  };

  const updateForm = (field, value) =>
    setForm((previous) => ({ ...previous, [field]: value }));

  const updateRequirement = (localId, field, value) =>
    setForm((previous) => ({
      ...previous,
      exigences: previous.exigences.map((requirement) =>
        requirement.localId === localId
          ? { ...requirement, [field]: value }
          : requirement,
      ),
    }));

  const removeRequirement = (localId) =>
    setForm((previous) => ({
      ...previous,
      exigences: previous.exigences.filter(
        (requirement) => requirement.localId !== localId,
      ),
    }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage(null);
    if (!form.titre.trim()) {
      setMessage({ text: "Le titre du poste est obligatoire." });
      return;
    }
    if (form.exigences.some((requirement) => !requirement.competenceId)) {
      setMessage({ text: "Sélectionnez une compétence pour chaque exigence." });
      return;
    }
    if (
      new Set(form.exigences.map((requirement) => requirement.competenceId)).size !==
      form.exigences.length
    ) {
      setMessage({ text: "Une compétence ne peut être sélectionnée qu'une seule fois." });
      return;
    }

    setSaving(true);
    try {
      const created = await organizationService.createPoste({
        titre: form.titre.trim(),
        description: form.description.trim(),
        exigences: form.exigences.map(({ competenceId, statut }) => ({
          competenceId,
          statut,
        })),
      });
      setPostes((previous) => [created, ...previous]);
      setForm({ titre: "", description: "", exigences: [newRequirement()] });
      setMessage({ type: "success", text: "Le poste a été publié." });
    } catch (error) {
      setMessage({
        text: getApiErrorMessage(error, "Impossible d'enregistrer le poste."),
      });
    } finally {
      setSaving(false);
    }
  };

  const removePoste = async (poste) => {
    if (!window.confirm(`Supprimer le poste « ${poste.titre} » ?`)) return;
    try {
      await organizationService.deletePoste(poste.id);
      setPostes((previous) => previous.filter((item) => item.id !== poste.id));
      setMessage({ type: "success", text: "Le poste a été supprimé." });
    } catch (error) {
      setMessage({
        text: getApiErrorMessage(error, "Impossible de supprimer le poste."),
      });
    }
  };

  return (
    <DashboardLayout
      title="Espace organisation"
      subtitle="Publiez vos postes et précisez les compétences obligatoires ou souhaitées."
      icon={Building2}
    >
      <div className="mb-6 flex justify-end">
        <Link
          to="/dashboard/organization/profil"
          className="inline-flex items-center gap-2 rounded-xl bg-brand-800 px-5 py-3 text-sm font-bold text-white transition hover:bg-brand-700"
        >
          <Building2 size={18} />
          Modifier mon compte
        </Link>
      </div>
      {message && <Alert type={message.type}>{message.text}</Alert>}
      <div className="grid gap-6 lg:grid-cols-[1fr_1.15fr]">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-cyan-50 text-brand-800">
              <BriefcaseBusiness size={20} />
            </span>
            <div>
              <h2 className="font-bold text-brand-900">Nouveau poste</h2>
              <p className="text-sm text-slate-500">Définissez les critères de votre offre.</p>
            </div>
          </div>
          <form onSubmit={handleSubmit}>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700" htmlFor="poste-title">
              Titre du poste
            </label>
            <input
              id="poste-title"
              value={form.titre}
              onChange={(event) => updateForm("titre", event.target.value)}
              placeholder="Ex. Développeur Full Stack"
              className="mb-4 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-accent focus:bg-white focus:ring-4 focus:ring-cyan-100"
            />
            <label className="mb-1.5 block text-sm font-semibold text-slate-700" htmlFor="poste-description">
              Description
            </label>
            <textarea
              id="poste-description"
              value={form.description}
              onChange={(event) => updateForm("description", event.target.value)}
              rows="3"
              placeholder="Décrivez la mission et l'environnement de travail…"
              className="mb-5 w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-accent focus:bg-white focus:ring-4 focus:ring-cyan-100"
            />

            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-700">Compétences requises</h3>
                <p className="mt-1 text-xs text-slate-500">Obligatoire = 2 points · Souhaitée = 1 point</p>
              </div>
              <button
                type="button"
                onClick={() => updateForm("exigences", [...form.exigences, newRequirement()])}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-cyan-200 px-3 py-2 text-xs font-bold text-brand-800 transition hover:bg-cyan-50"
              >
                <Plus size={15} /> Ajouter
              </button>
            </div>
            <div className="space-y-3">
              {form.exigences.map((requirement) => (
                <div key={requirement.localId} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="flex gap-2">
                    <select
                      value={requirement.competenceId}
                      onChange={(event) => updateRequirement(requirement.localId, "competenceId", event.target.value)}
                      className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-accent focus:ring-4 focus:ring-cyan-100"
                    >
                      <option value="">Sélectionner une compétence</option>
                      {skills.map((skill) => (
                        <option key={skill.id} value={skill.id}>{skill.name}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => removeRequirement(requirement.localId)}
                      aria-label="Retirer la compétence"
                      className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                    >
                      <X size={18} />
                    </button>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {["OBLIGATOIRE", "SOUHAITEE"].map((status) => (
                      <label key={status} className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${requirement.statut === status ? "border-brand-800 bg-brand-800 text-white" : "border-slate-200 bg-white text-slate-600 hover:border-cyan-300"}`}>
                        <input
                          type="radio"
                          name={`status-${requirement.localId}`}
                          value={status}
                          checked={requirement.statut === status}
                          onChange={(event) => updateRequirement(requirement.localId, "statut", event.target.value)}
                          className="sr-only"
                        />
                        {status === "OBLIGATOIRE" ? "Obligatoire · 2" : "Souhaitée · 1"}
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <button
              type="submit"
              disabled={saving || loading}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-800 px-5 py-3 text-sm font-bold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save size={17} /> {saving ? "Publication…" : "Publier le poste"}
            </button>
          </form>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-6 py-5">
            <div className="flex items-center gap-3">
              <ClipboardList className="text-accent-dark" size={21} />
              <div>
                <h2 className="font-bold text-brand-900">Mes postes</h2>
                <p className="text-sm text-slate-500">{currentUser?.nom || "Votre organisation"}</p>
              </div>
              <Link
                to="/dashboard/organization/postes"
                className="ml-auto text-xs font-bold text-brand-800 hover:text-brand-600"
              >
                Voir la liste complète
              </Link>
            </div>
          </div>
          {loading ? (
            <div className="p-8 text-center text-sm text-slate-500">Chargement…</div>
          ) : postes.length ? (
            <div className="divide-y divide-slate-100">
              {postes.map((poste) => (
                <article key={poste.id} className="p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-brand-900">{poste.titre}</h3>
                      {poste.description && <p className="mt-1 text-sm leading-6 text-slate-600">{poste.description}</p>}
                    </div>
                    <button
                      type="button"
                      onClick={() => removePoste(poste)}
                      aria-label={`Supprimer ${poste.titre}`}
                      className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {(poste.exigences || []).map((requirement) => (
                      <span key={`${poste.id}-${requirement.competenceId}`} className={`rounded-full px-3 py-1.5 text-xs font-semibold ${requirement.statut === "OBLIGATOIRE" ? "bg-cyan-100 text-brand-900" : "bg-slate-100 text-slate-600"}`}>
                        {getSkillName(requirement.competenceId)} · {requirement.statut === "OBLIGATOIRE" ? "Obligatoire · 2" : "Souhaitée · 1"}
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-sm text-slate-500">Aucun poste publié pour le moment.</div>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
};

export default OrganizationDashboard;

