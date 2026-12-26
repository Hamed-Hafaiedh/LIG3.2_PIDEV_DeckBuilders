import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import developerService from "../services/developerService";
import { getApiErrorMessage } from "../api/apiConfig";
import Alert from "../components/common/Alert";
import DeveloperLayout from "../components/developer/DeveloperLayout";

const PostsList = () => {
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    developerService
      .getApplications()
      .then((applications) => {
        if (!active) return;
        setPosts(Array.isArray(applications) ? applications : []);
      })
      .catch((requestError) => {
        if (active) setError(getApiErrorMessage(requestError, "Impossible de charger les postes."));
      })
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  return (
    <DeveloperLayout>
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <h1 className="text-3xl font-black text-white">Mes candidatures</h1>
        <p className="mt-2 text-[#B6C2D9]">Consultez les offres auxquelles vous avez postulé et leur statut.</p>
      <div className="mt-6">
      {error && <Alert type="error" text={error} />}
      {loading ? (
        <p className="text-slate-500">Chargement des postes...</p>
      ) : posts.length === 0 ? (
        <p className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-500">Aucun poste trouvé.</p>
      ) : (
        <div className="grid gap-4">
          {posts.map((application) => (
            <article
              key={application.id}
              className="cursor-pointer rounded-2xl border border-white/10 bg-[#151C32] p-5 shadow-sm transition hover:border-cyan-300"
              onClick={() => navigate(`/dashboard/developer/postes/${application.posteId}`)}
            >
              <h2 className="text-lg font-bold text-white">Offre {application.posteId}</h2>
              <p className="mt-2 text-sm text-slate-300">
                Statut : {application.statut || "ENVOYEE"}
              </p>
              {application.dateCandidature && (
                <p className="mt-1 text-xs text-slate-400">
                  Candidature du {new Date(application.dateCandidature).toLocaleDateString("fr-FR")}
                </p>
              )}
              <span className="mt-4 inline-block text-sm font-bold text-cyan-300">Voir le détail</span>
            </article>
          ))}
        </div>
      )}
      </div>
      </div>
    </DeveloperLayout>
  );
};

export default PostsList;
