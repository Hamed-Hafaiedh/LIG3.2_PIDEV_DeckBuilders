import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  BriefcaseBusiness,
  CalendarDays,
  Pencil,
  Plus,
  Save,
  Scale,
  Trash2,
  X,
} from "lucide-react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import organizationService from "../services/organizationService";
import { getApiErrorMessage } from "../api/apiConfig";
import Alert from "../components/common/Alert";
import OrganizationLayout from "../components/organization/OrganizationLayout";

const makeRequirement = (competenceId = "", statut = "OBLIGATOIRE") => ({
  localId: Date.now() + Math.random(),
  competenceId,
  statut,
});

const OrganizationPosteDetail = () => {
  const { posteId } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [poste, setPoste] = useState(null);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);

  // US-W26 : États pour le mode modification du poste
  const [isEditing, setIsEditing] = useState(searchParams.get("edit") === "1");
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ titre: "", description: "", exigences: [] });

  // US-W27 : États pour la modale de confirmation de suppression
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Remplit le formulaire avec les valeurs actuelles du poste
  const fillFormFromPoste = (currentPoste) => {
    const exigences = (currentPoste.exigences || []).map((req) =>
      makeRequirement(req.competenceId, req.statut || "OBLIGATOIRE"),
    );
    setForm({
      titre: currentPoste.titre || "",
      description: currentPoste.description || "",
      exigences: exigences.length ? exigences : [makeRequirement()],
    });
  };

  // Charge le détail du poste et la liste des compétences
  useEffect(() => {
    const loadPoste = async () => {
      try {
        const [posteResponse, skillsResponse] = await Promise.all([
          organizationService.getMyPoste(posteId),
          organizationService.getSkills(),
        ]);
        setPoste(posteResponse);
        fillFormFromPoste(posteResponse);
        setSkills(
          Array.isArray(skillsResponse)
            ? skillsResponse
            : skillsResponse?.skills || [],
        );
      } catch (error) {
        const status = error.response?.status;
        setMessage({
          text:
            status === 403
              ? "Vous n'êtes pas autorisé à consulter ce poste."
              : getApiErrorMessage(error, "Impossible de charger le détail du poste."),
        });
      } finally {
        setLoading(false);
      }
    };
    loadPoste();
  }, [posteId]);

  const getSkillName = (skillId) => {
    const skill = skills.find((item) => item.id === skillId);
    return skill ? skill.name : "Compétence inconnue";
  };

  // US-W26 : Enregistre les modifications du poste via PUT /organization/postes/{id}
  const handleSaveUpdate = async (event) => {
    event.preventDefault();
    setMessage(null);
    if (!form.titre.trim()) {
      setMessage({ text: "Le titre du poste est obligatoire." });
      return;
    }
    if (form.exigences.some((req) => !req.competenceId)) {
      setMessage({ text: "Sélectionnez une compétence pour chaque exigence." });
      return;
    }
    if (
      new Set(form.exigences.map((req) => req.competenceId)).size !==
      form.exigences.length
    ) {
      setMessage({ text: "Une compétence ne peut être sélectionnée qu'une seule fois." });
      return;
    }

    setSaving(true);
    try {
      const updated = await organizationService.updatePoste(posteId, {
        titre: form.titre.trim(),
        description: form.description.trim(),
        exigences: form.exigences.map(({ competenceId, statut }) => ({
          competenceId,
          statut,
        })),
      });
      setPoste(updated);
      fillFormFromPoste(updated);
      setIsEditing(false);
      setMessage({ type: "success", text: "Le poste a été modifié avec succès." });
    } catch (error) {
      setMessage({
        text: getApiErrorMessage(error, "Impossible de modifier ce poste."),
      });
    } finally {
      setSaving(false);
    }
  };

  // US-W27 : Supprime le poste et redirige vers la liste des postes
  const handleConfirmDelete = async () => {
    setDeleting(true);
    try {
      await organizationService.deletePoste(posteId);
      navigate("/dashboard/organization/postes");
    } catch (error) {
      setShowDeleteModal(false);
      setMessage({
        text: getApiErrorMessage(error, "Impossible de supprimer ce poste."),
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <OrganizationLayout>
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="mb-2 text-3xl font-black text-white">{poste?.titre || "Détail du poste"}</h1>
      <p className="mb-5 text-[#B6C2D9]">Consultez, modifiez ou supprimez cette offre.</p>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/dashboard/organization/postes"
          className="inline-flex items-center gap-2 text-sm font-semibold text-brand-800 hover:text-brand-600"
        >
          <ArrowLeft size={16} /> Retour à mes postes
        </Link>

        {/* Boutons Modifier (US-W26) et Supprimer (US-W27) */}
        {!loading && poste && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                fillFormFromPoste(poste);
                setIsEditing((prev) => !prev);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-200 bg-white px-3 py-2 text-sm font-semibold text-brand-800 hover:bg-cyan-50"
            >
              <Pencil size={15} /> {isEditing ? "Fermer l'édition" : "Modifier"}
            </button>
            <button
              type="button"
              onClick={() => setShowDeleteModal(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-100"
            >
              <Trash2 size={15} /> Supprimer
            </button>
          </div>
        )}
      </div>

      {loading && (
        <div className="rounded-2xl bg-white p-10 text-center text-sm text-slate-500">
          Chargement…
        </div>
      )}
      {!loading && message && <Alert type={message.type}>{message.text}</Alert>}

      {/* US-W26 : Formulaire de modification du poste */}
      {!loading && poste && isEditing && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-bold text-brand-900">Modifier le poste</h2>
          <form onSubmit={handleSaveUpdate}>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700" htmlFor="edit-titre">
              Titre du poste
            </label>
            <input
              id="edit-titre"
              value={form.titre}
              onChange={(event) => setForm((p) => ({ ...p, titre: event.target.value }))}
              className="mb-4 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-accent focus:bg-white"
            />

            <label className="mb-1.5 block text-sm font-semibold text-slate-700" htmlFor="edit-description">
              Description
            </label>
            <textarea
              id="edit-description"
              rows="4"
              value={form.description}
              onChange={(event) => setForm((p) => ({ ...p, description: event.target.value }))}
              className="mb-5 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-accent focus:bg-white"
            />

            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-700">Compétences requises</h3>
              <button
                type="button"
                onClick={() =>
                  setForm((p) => ({ ...p, exigences: [...p.exigences, makeRequirement()] }))
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-200 px-3 py-1.5 text-xs font-bold text-brand-800 hover:bg-cyan-50"
              >
                <Plus size={14} /> Ajouter
              </button>
            </div>

            <div className="space-y-3">
              {form.exigences.map((req) => (
                <div key={req.localId} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="flex gap-2">
                    <select
                      value={req.competenceId}
                      onChange={(event) =>
                        setForm((p) => ({
                          ...p,
                          exigences: p.exigences.map((item) =>
                            item.localId === req.localId
                              ? { ...item, competenceId: event.target.value }
                              : item,
                          ),
                        }))
                      }
                      className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                    >
                      <option value="">Sélectionner une compétence</option>
                      {skills.map((skill) => (
                        <option key={skill.id} value={skill.id}>
                          {skill.name}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() =>
                        setForm((p) => ({
                          ...p,
                          exigences: p.exigences.filter((item) => item.localId !== req.localId),
                        }))
                      }
                      aria-label="Retirer la compétence"
                      className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <X size={16} />
                    </button>
                  </div>
                  <div className="mt-2 flex gap-2">
                    {["OBLIGATOIRE", "SOUHAITEE"].map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() =>
                          setForm((p) => ({
                            ...p,
                            exigences: p.exigences.map((item) =>
                              item.localId === req.localId ? { ...item, statut: status } : item,
                            ),
                          }))
                        }
                        className={`rounded-lg border px-3 py-1 text-xs font-semibold ${req.statut === status ? "border-brand-800 bg-brand-800 text-white" : "border-slate-200 bg-white text-slate-600"}`}
                      >
                        {status === "OBLIGATOIRE" ? "Obligatoire · 2" : "Souhaitée · 1"}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex gap-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-brand-800 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700 disabled:opacity-60"
              >
                <Save size={16} /> {saving ? "Enregistrement…" : "Enregistrer"}
              </button>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Annuler
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Vue consultation du poste */}
      {!loading && poste && !isEditing && (
        <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-brand-900">Description</h2>
            <p className="mt-4 whitespace-pre-line text-sm leading-7 text-slate-600">
              {poste.description || "Aucune description renseignée."}
            </p>
            {poste.datePublication && (
              <p className="mt-6 inline-flex items-center gap-2 text-sm text-slate-500">
                <CalendarDays size={16} /> Publié le{" "}
                {new Date(poste.datePublication).toLocaleDateString("fr-FR")}
              </p>
            )}
          </section>
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <Scale className="text-accent-dark" size={21} />
              <div>
                <h2 className="font-bold text-brand-900">Exigences de compétences</h2>
                <p className="mt-1 text-sm text-slate-500">Pondération utilisée pour ce poste.</p>
              </div>
            </div>
            {(poste.exigences || []).length ? (
              <div className="space-y-3">
                {poste.exigences.map((requirement) => {
                  const required = requirement.statut === "OBLIGATOIRE";
                  return (
                    <div
                      key={requirement.competenceId}
                      className="flex items-center justify-between gap-4 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3"
                    >
                      <div>
                        <p className="font-semibold text-slate-800">
                          {getSkillName(requirement.competenceId)}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {required ? "Compétence obligatoire" : "Compétence souhaitée"}
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${required ? "bg-cyan-100 text-brand-900" : "bg-slate-200 text-slate-700"}`}
                      >
                        Poids : {requirement.poids ?? (required ? 2 : 1)}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-slate-500">Aucune compétence exigée.</p>
            )}
          </section>
        </div>
      )}

      {/* US-W27 : Modale de confirmation de suppression */}
      {showDeleteModal && poste && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-red-50 text-red-600">
                <AlertTriangle size={20} />
              </span>
              <div>
                <h3 className="text-base font-bold text-slate-900">Supprimer ce poste ?</h3>
                <p className="mt-1 text-sm text-slate-600">
                  Vous êtes sur le point de supprimer{" "}
                  <span className="font-semibold text-slate-800">{poste.titre}</span>. Cette action
                  est irréversible.
                </p>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setShowDeleteModal(false)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Annuler
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
              >
                <Trash2 size={15} /> {deleting ? "Suppression…" : "Supprimer"}
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
    </OrganizationLayout>
  );
};

export default OrganizationPosteDetail;
