import { useEffect, useState } from "react";
import { ArrowLeft, BriefcaseBusiness } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import developerService from "../services/developerService";
import { getApiErrorMessage } from "../api/apiConfig";
import Alert from "../components/common/Alert";
import DashboardLayout from "../components/common/DashboardLayout";

const PostDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    developerService
      .getPostDetail(id)
      .then((response) => active && setPost(response))
      .catch((requestError) => {
        if (active) setError(getApiErrorMessage(requestError, "Impossible de charger le poste."));
      })
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [id]);

  return (
    <DashboardLayout
      title="Détail du poste"
      subtitle="Informations et compétences exigées pour cette offre."
      icon={BriefcaseBusiness}
    >
      <button
        type="button"
        onClick={() => navigate("/dashboard/developer/postes")}
        className="mb-5 inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-brand-800"
      >
        <ArrowLeft size={16} /> Retour aux postes
      </button>
      {loading ? (
        <p className="text-slate-500">Chargement du poste...</p>
      ) : error ? (
        <Alert type="error" text={error} />
      ) : post ? (
        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-2xl font-bold text-brand-900">{post.titre}</h2>
          {post.datePublication && (
            <p className="mt-2 text-sm text-slate-500">
              Publié le {new Date(post.datePublication).toLocaleDateString("fr-FR")}
            </p>
          )}
          <h3 className="mt-6 font-bold text-brand-900">Description</h3>
          <p className="mt-2 whitespace-pre-line text-slate-600">{post.description}</p>
          <h3 className="mt-6 font-bold text-brand-900">Compétences exigées</h3>
          {post.exigences?.length ? (
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {post.exigences.map((exigence, index) => (
                <div key={`${exigence.competenceId || index}`} className="rounded-xl border border-slate-200 p-4">
                  <p className="font-semibold text-brand-900">
                    {exigence.competence || exigence.competenceId || "Compétence"}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    Statut : {exigence.statut}
                    {exigence.poids != null ? ` — Poids : ${exigence.poids}` : ""}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-2 text-slate-500">Aucune exigence renseignée.</p>
          )}
        </article>
      ) : null}
    </DashboardLayout>
  );
};

export default PostDetail;
