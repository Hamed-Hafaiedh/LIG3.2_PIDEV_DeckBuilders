import { useEffect, useState } from "react";
import {
  AlertTriangle,
  BriefcaseBusiness,
  ChevronLeft,
  ChevronRight,
  Eye,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { Link } from "react-router-dom";
import organizationService from "../services/organizationService";
import { getApiErrorMessage } from "../api/apiConfig";
import Alert from "../components/common/Alert";
import OrganizationLayout from "../components/organization/OrganizationLayout";

const OrganizationPostes = () => {
  const [pageData, setPageData] = useState({
    content: [],
    number: 0,
    totalPages: 0,
    totalElements: 0,
  });
  const [skills, setSkills] = useState([]);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);
  // US-W27 : État pour la confirmation de suppression d'un poste
  const [posteToDelete, setPosteToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [createForm, setCreateForm] = useState({
    titre: "",
    description: "",
    typeContrat: "",
    localisation: "",
    teletravail: false,
    exigences: [],
  });

  // Charge la liste paginée des postes et les compétences disponibles
  useEffect(() => {
    const loadPostes = async () => {
      setLoading(true);
      try {
        const [postesResponse, skillsResponse] = await Promise.all([
          organizationService.getMyPostes(page),
          organizationService.getSkills(),
        ]);
        setPageData(postesResponse);
        const skillList = Array.isArray(skillsResponse)
          ? skillsResponse
          : skillsResponse?.skills || [];
        setSkills(skillList);
        setMessage(null);
      } catch (error) {
        setMessage({
          text: getApiErrorMessage(error, "Impossible de charger la liste des postes."),
        });
      } finally {
        setLoading(false);
      }
    };
    loadPostes();
  }, [page]);

  // Trouve le nom d'une compétence à partir de son identifiant
  const getSkillName = (skillId) => {
    const skill = skills.find((item) => item.id === skillId);
    return skill ? skill.name : "Compétence";
  };

  // US-W27 : Supprime le poste sélectionné et met à jour la liste affichée
  const confirmDelete = async () => {
    if (!posteToDelete) return;
    setDeleting(true);
    try {
      await organizationService.deletePoste(posteToDelete.id);
      setPageData((previous) => ({
        ...previous,
        content: (previous.content || []).filter((item) => item.id !== posteToDelete.id),
        totalElements: Math.max(0, (previous.totalElements || 1) - 1),
      }));
      setPosteToDelete(null);
      setMessage({ type: "success", text: "Le poste a été supprimé." });
    } catch (error) {
      setMessage({
        text: getApiErrorMessage(error, "Impossible de supprimer le poste."),
      });
    } finally {
      setDeleting(false);
    }
  };

  const resetCreateForm = () =>
    setCreateForm({
      titre: "",
      description: "",
      typeContrat: "",
      localisation: "",
      teletravail: false,
      exigences: [],
    });

  const toggleRequirement = (skillId) => {
    setCreateForm((previous) => {
      const exists = previous.exigences.some(
        (requirement) => requirement.competenceId === skillId,
      );
      return {
        ...previous,
        exigences: exists
          ? previous.exigences.filter(
              (requirement) => requirement.competenceId !== skillId,
            )
          : [
              ...previous.exigences,
              { competenceId: skillId, statut: "OBLIGATOIRE" },
            ],
      };
    });
  };

  const publishPost = async (event) => {
    event.preventDefault();
    setMessage(null);
    if (!createForm.titre.trim()) {
      setMessage({ text: "Le titre de l’offre est obligatoire." });
      return;
    }
    if (!createForm.description.trim()) {
      setMessage({ text: "La description de l’offre est obligatoire." });
      return;
    }
    setSaving(true);
    try {
      const created = await organizationService.createPoste({
        titre: createForm.titre.trim(),
        description: createForm.description.trim(),
        typeContrat: createForm.typeContrat || null,
        localisation: createForm.localisation.trim() || null,
        teletravail: createForm.teletravail,
        exigences: createForm.exigences,
      });
      setPageData((previous) => ({
        ...previous,
        content: [created, ...(previous.content || [])],
        totalElements: (previous.totalElements || 0) + 1,
      }));
      resetCreateForm();
      setCreateOpen(false);
      setMessage({
        type: "success",
        text: "L’offre a été publiée et est visible dans l’accueil développeur.",
      });
    } catch (error) {
      setMessage({
        text: getApiErrorMessage(error, "Impossible de publier l’offre."),
      });
    } finally {
      setSaving(false);
    }
  };

  const postes = pageData.content || [];
  const canPrevious = page > 0;
  const canNext = pageData.totalPages > page + 1;

  return (
    <OrganizationLayout>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-black text-white">Mes offres</h1>
            <p className="mt-2 text-[#B6C2D9]">Consultez, modifiez ou publiez les offres de votre organisation.</p>
          </div>
          <button
            type="button"
            onClick={() => setCreateOpen((open) => !open)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-400 px-5 py-3 font-black text-[#0B1020] hover:bg-violet-300"
          >
            <Plus size={18} /> Publier une offre
          </button>
        </div>
        <div className="mt-6">
      {message && <Alert type={message.type}>{message.text}</Alert>}
      {createOpen && (
        <form onSubmit={publishPost} className="mb-6 rounded-2xl border border-violet-300/20 bg-[#151C32] p-5 sm:p-6">
          <h2 className="text-xl font-bold text-white">Nouvelle offre publiée</h2>
          <p className="mt-1 text-sm text-[#B6C2D9]">Elle apparaîtra dans l’accueil des développeurs après publication.</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-semibold text-slate-200 sm:col-span-2">
              Titre du poste *
              <input value={createForm.titre} onChange={(event) => setCreateForm((previous) => ({ ...previous, titre: event.target.value }))} className="mt-2 w-full rounded-xl border border-white/15 bg-white/[0.06] px-4 py-3 text-base text-white outline-none focus:border-violet-300" placeholder="Ex. Développeur Full Stack" />
            </label>
            <label className="text-sm font-semibold text-slate-200 sm:col-span-2">
              Description *
              <textarea value={createForm.description} onChange={(event) => setCreateForm((previous) => ({ ...previous, description: event.target.value }))} rows={5} className="mt-2 w-full resize-y rounded-xl border border-white/15 bg-white/[0.06] px-4 py-3 text-base text-white outline-none focus:border-violet-300" placeholder="Mission, responsabilités, environnement de travail…" />
            </label>
            <label className="text-sm font-semibold text-slate-200">
              Type de contrat
              <select value={createForm.typeContrat} onChange={(event) => setCreateForm((previous) => ({ ...previous, typeContrat: event.target.value }))} className="mt-2 w-full rounded-xl border border-white/15 bg-[#151C32] px-4 py-3 text-base text-white">
                <option value="">Non renseigné</option>
                <option value="CDI">CDI</option>
                <option value="CDD">CDD</option>
                <option value="FREELANCE">Freelance</option>
                <option value="STAGE">Stage</option>
              </select>
            </label>
            <label className="text-sm font-semibold text-slate-200">
              Localisation
              <input value={createForm.localisation} onChange={(event) => setCreateForm((previous) => ({ ...previous, localisation: event.target.value }))} className="mt-2 w-full rounded-xl border border-white/15 bg-white/[0.06] px-4 py-3 text-base text-white outline-none focus:border-violet-300" placeholder="Ex. Tunis" />
            </label>
            <label className="flex items-center gap-3 text-sm font-semibold text-slate-200 sm:col-span-2">
              <input type="checkbox" checked={createForm.teletravail} onChange={(event) => setCreateForm((previous) => ({ ...previous, teletravail: event.target.checked }))} />
              Télétravail possible
            </label>
          </div>
          <fieldset className="mt-5">
            <legend className="text-sm font-bold text-slate-200">Compétences requises</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {skills.map((skill) => {
                const selected = createForm.exigences.some((requirement) => requirement.competenceId === skill.id);
                return (
                  <button key={skill.id} type="button" aria-pressed={selected} onClick={() => toggleRequirement(skill.id)} className={`rounded-full border px-3 py-2 text-sm font-semibold ${selected ? "border-violet-300 bg-violet-300 text-[#0B1020]" : "border-violet-300/30 text-violet-200"}`}>
                    {skill.name}
                  </button>
                );
              })}
            </div>
          </fieldset>
          <div className="mt-6 flex justify-end gap-3">
            <button type="button" onClick={() => { resetCreateForm(); setCreateOpen(false); }} className="rounded-xl px-4 py-2.5 font-bold text-slate-300">Annuler</button>
            <button type="submit" disabled={saving} className="rounded-xl bg-violet-400 px-5 py-2.5 font-black text-[#0B1020] disabled:opacity-60">
              {saving ? "Publication…" : "Publier l’offre"}
            </button>
          </div>
        </form>
      )}
      <section className="overflow-hidden rounded-2xl border border-violet-300/15 bg-[#151C32] shadow-xl">
        <div className="border-b border-violet-300/10 px-6 py-5">
          <h2 className="font-bold text-white">Liste des postes</h2>
          <p className="mt-1 text-sm text-slate-400">
            {pageData.totalElements || 0} poste{pageData.totalElements > 1 ? "s" : ""} créé
            {pageData.totalElements > 1 ? "s" : ""}
          </p>
        </div>
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-400">Chargement…</div>
        ) : postes.length ? (
          <div className="divide-y divide-violet-300/10">
            {postes.map((poste) => (
              <article
                key={poste.id}
                className="flex flex-col gap-4 px-6 py-5 transition hover:bg-violet-300/[0.035] sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <h3 className="truncate font-bold text-white">{poste.titre}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-300">
                    {poste.description || "Aucune description."}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {(poste.exigences || []).map((requirement) => (
                      <span
                        key={`${poste.id}-${requirement.competenceId}`}
                        className="rounded-full bg-violet-400/12 px-2.5 py-1 text-xs font-semibold text-violet-200"
                      >
                        {getSkillName(requirement.competenceId)}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Boutons d'action : voir détail, modifier (US-W26) et supprimer (US-W27) */}
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <Link
                    to={`/dashboard/organization/postes/${poste.id}`}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-violet-300/30 px-3 py-2 text-sm font-semibold text-violet-200 transition hover:bg-violet-300/10"
                  >
                    <Eye size={16} /> Détail
                  </Link>
                  <Link
                    to={`/dashboard/organization/postes/${poste.id}?edit=1`}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/15 px-3 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/5"
                  >
                    <Pencil size={15} /> Modifier
                  </Link>
                  <button
                    type="button"
                    onClick={() => setPosteToDelete(poste)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100"
                  >
                    <Trash2 size={15} /> Supprimer
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="p-10 text-center text-sm text-slate-400">
            Aucun poste créé pour le moment.
          </div>
        )}
        {pageData.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-violet-300/10 px-6 py-4">
            <button
              type="button"
              disabled={!canPrevious || loading}
              onClick={() => setPage((current) => current - 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-2 text-sm font-semibold text-slate-200 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={16} /> Précédent
            </button>
            <span className="text-sm text-slate-400">
              Page {page + 1} sur {pageData.totalPages}
            </span>
            <button
              type="button"
              disabled={!canNext || loading}
              onClick={() => setPage((current) => current + 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-2 text-sm font-semibold text-slate-200 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Suivant <ChevronRight size={16} />
            </button>
          </div>
        )}
      </section>

      {/* US-W27 : Modale de confirmation de suppression */}
      {posteToDelete && (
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
                  Voulez-vous vraiment supprimer{" "}
                  <span className="font-semibold text-slate-800">{posteToDelete.titre}</span> ?
                </p>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setPosteToDelete(null)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Annuler
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDelete}
                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
              >
                <Trash2 size={15} /> {deleting ? "Suppression…" : "Supprimer"}
              </button>
            </div>
          </div>
        </div>
      )}
        </div>
      </div>
    </OrganizationLayout>
  );
};

export default OrganizationPostes;
