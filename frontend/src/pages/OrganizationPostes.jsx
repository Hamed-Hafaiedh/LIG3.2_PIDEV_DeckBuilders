import { useEffect, useState } from "react";
import { BriefcaseBusiness, ChevronLeft, ChevronRight, Eye } from "lucide-react";
import { Link } from "react-router-dom";
import organizationService from "../services/organizationService";
import { getApiErrorMessage } from "../api/apiConfig";
import Alert from "../components/common/Alert";
import DashboardLayout from "../components/common/DashboardLayout";

const OrganizationPostes = () => {
  const [pageData, setPageData] = useState({ content: [], number: 0, totalPages: 0, totalElements: 0 });
  const [skills, setSkills] = useState([]);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);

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

  const getSkillName = (skillId) => {
    const skill = skills.find((skill) => skill.id === skillId);
    return skill ? skill.name : "Compétence";
  };

  const postes = pageData.content || [];
  const canPrevious = page > 0;
  const canNext = pageData.totalPages > page + 1;

  return (
    <DashboardLayout
      title="Mes postes"
      subtitle="Consultez les postes créés par votre organisation."
      icon={BriefcaseBusiness}
    >
      {message && <Alert>{message.text}</Alert>}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-5">
          <h2 className="font-bold text-brand-900">Liste des postes</h2>
          <p className="mt-1 text-sm text-slate-500">
            {pageData.totalElements || 0} poste{pageData.totalElements > 1 ? "s" : ""} créé{pageData.totalElements > 1 ? "s" : ""}
          </p>
        </div>
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Chargement…</div>
        ) : postes.length ? (
          <div className="divide-y divide-slate-100">
            {postes.map((poste) => (
              <article key={poste.id} className="flex flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <h3 className="truncate font-bold text-brand-900">{poste.titre}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-600">{poste.description || "Aucune description."}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {(poste.exigences || []).map((requirement) => (
                      <span key={`${poste.id}-${requirement.competenceId}`} className="rounded-full bg-cyan-50 px-2.5 py-1 text-xs font-semibold text-brand-900">
                        {getSkillName(requirement.competenceId)}
                      </span>
                    ))}
                  </div>
                </div>
                <Link
                  to={`/dashboard/organization/postes/${poste.id}`}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-cyan-200 px-3 py-2 text-sm font-semibold text-brand-800 transition hover:bg-cyan-50"
                >
                  <Eye size={16} /> Voir le détail
                </Link>
              </article>
            ))}
          </div>
        ) : (
          <div className="p-10 text-center text-sm text-slate-500">Aucun poste créé pour le moment.</div>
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
            <span className="text-sm text-slate-500">Page {page + 1} sur {pageData.totalPages}</span>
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
    </DashboardLayout>
  );
};

export default OrganizationPostes;
