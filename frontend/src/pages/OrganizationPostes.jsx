import { useEffect, useState } from "react";
import {
  AlertTriangle,
  BriefcaseBusiness,
  ChevronLeft,
  ChevronRight,
  Eye,
  Pencil,
  Trash2,
} from "lucide-react";
import { Link } from "react-router-dom";
import organizationService from "../services/organizationService";
import { getApiErrorMessage } from "../api/apiConfig";
import Alert from "../components/common/Alert";
import DashboardLayout from "../components/common/DashboardLayout";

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

  const postes = pageData.content || [];
  const canPrevious = page > 0;
  const canNext = pageData.totalPages > page + 1;

  return (
    <DashboardLayout
      title="Mes postes"
      subtitle="Consultez, modifiez ou supprimez les postes créés par votre organisation."
      icon={BriefcaseBusiness}
    >
      {message && <Alert type={message.type}>{message.text}</Alert>}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-5">
          <h2 className="font-bold text-brand-900">Liste des postes</h2>
          <p className="mt-1 text-sm text-slate-500">
            {pageData.totalElements || 0} poste{pageData.totalElements > 1 ? "s" : ""} créé
            {pageData.totalElements > 1 ? "s" : ""}
          </p>
        </div>
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Chargement…</div>
        ) : postes.length ? (
          <div className="divide-y divide-slate-100">
            {postes.map((poste) => (
              <article
                key={poste.id}
                className="flex flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <h3 className="truncate font-bold text-brand-900">{poste.titre}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-600">
                    {poste.description || "Aucune description."}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {(poste.exigences || []).map((requirement) => (
                      <span
                        key={`${poste.id}-${requirement.competenceId}`}
                        className="rounded-full bg-cyan-50 px-2.5 py-1 text-xs font-semibold text-brand-900"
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
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-cyan-200 px-3 py-2 text-sm font-semibold text-brand-800 transition hover:bg-cyan-50"
                  >
                    <Eye size={16} /> Détail
                  </Link>
                  <Link
                    to={`/dashboard/organization/postes/${poste.id}?edit=1`}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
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
          <div className="p-10 text-center text-sm text-slate-500">
            Aucun poste créé pour le moment.
          </div>
        )}
        {pageData.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 px-6 py-4">
            <button
              type="button"
              disabled={!canPrevious || loading}
              onClick={() => setPage((current) => current - 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={16} /> Précédent
            </button>
            <span className="text-sm text-slate-500">
              Page {page + 1} sur {pageData.totalPages}
            </span>
            <button
              type="button"
              disabled={!canNext || loading}
              onClick={() => setPage((current) => current + 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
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
    </DashboardLayout>
  );
};

export default OrganizationPostes;
