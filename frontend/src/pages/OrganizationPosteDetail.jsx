import { useEffect, useState } from "react";
import { ArrowLeft, BriefcaseBusiness, CalendarDays, Scale } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import organizationService from "../services/organizationService";
import { getApiErrorMessage } from "../api/apiConfig";
import Alert from "../components/common/Alert";
import DashboardLayout from "../components/common/DashboardLayout";

const OrganizationPosteDetail = () => {
  const { posteId } = useParams();
  const [poste, setPoste] = useState(null);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    const loadPoste = async () => {
      try {
        const [posteResponse, skillsResponse] = await Promise.all([
          organizationService.getMyPoste(posteId),
          organizationService.getSkills(),
        ]);
        setPoste(posteResponse);
        setSkills(Array.isArray(skillsResponse) ? skillsResponse : skillsResponse?.skills || []);
      } catch (error) {
        const status = error.response?.status;
        setMessage({
          text: status === 403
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
    const skill = skills.find((skill) => skill.id === skillId);
    return skill ? skill.name : "Compétence inconnue";
  };

  return (
    <DashboardLayout
      title={poste?.titre || "Détail du poste"}
      subtitle="Consultez la description et les exigences de compétences."
      icon={BriefcaseBusiness}
    >
      <Link to="/dashboard/organization/postes" className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-brand-800 hover:text-brand-600">
        <ArrowLeft size={16} /> Retour à mes postes
      </Link>
      {loading && <div className="rounded-2xl bg-white p-10 text-center text-sm text-slate-500">Chargement…</div>}
      {!loading && message && <Alert>{message.text}</Alert>}
      {!loading && poste && (
        <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-brand-900">{poste.titre}</h2>
            <p className="mt-4 whitespace-pre-line text-sm leading-7 text-slate-600">
              {poste.description || "Aucune description renseignée."}
            </p>
            {poste.datePublication && (
              <p className="mt-6 inline-flex items-center gap-2 text-sm text-slate-500">
                <CalendarDays size={16} /> Publié le {new Date(poste.datePublication).toLocaleDateString("fr-FR")}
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
                    <div key={requirement.competenceId} className="flex items-center justify-between gap-4 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3">
                      <div>
                        <p className="font-semibold text-slate-800">{getSkillName(requirement.competenceId)}</p>
                        <p className="mt-1 text-xs text-slate-500">{required ? "Compétence obligatoire" : "Compétence souhaitée"}</p>
                      </div>
                      <span className={`rounded-full px-3 py-1 text-xs font-bold ${required ? "bg-cyan-100 text-brand-900" : "bg-slate-200 text-slate-700"}`}>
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
    </DashboardLayout>
  );
};

export default OrganizationPosteDetail;
