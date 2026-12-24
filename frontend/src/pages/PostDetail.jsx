import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import developerService from "../services/developerService";
import { getApiErrorMessage } from "../api/apiConfig";
import Alert from "../components/common/Alert";
import DeveloperLayout from "../components/developer/DeveloperLayout";

const PostDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [skillGap, setSkillGap] = useState(null);
  const [skillGapLoading, setSkillGapLoading] = useState(true);
  const [skillGapError, setSkillGapError] = useState("");
  const [application, setApplication] = useState(null);
  const [applicationLoading, setApplicationLoading] = useState(true);
  const [applicationSaving, setApplicationSaving] = useState(false);
  const [applicationMessage, setApplicationMessage] = useState("");
  const [applicationError, setApplicationError] = useState("");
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

  useEffect(() => {
    let active = true;
    setApplicationLoading(true);
    developerService
      .getPostApplicationStatus(id)
      .then((response) => active && setApplication(response))
      .catch((requestError) => {
        if (active && requestError.response?.status !== 404) {
          setApplicationError(
            getApiErrorMessage(
              requestError,
              "Impossible de consulter votre candidature.",
            ),
          );
        }
      })
      .finally(() => active && setApplicationLoading(false));
    return () => {
      active = false;
    };
  }, [id]);

  const applyToPost = async () => {
    setApplicationSaving(true);
    setApplicationError("");
    setApplicationMessage("");
    try {
      const candidature = await developerService.applyToPost(id);
      setApplication(candidature);
      setApplicationMessage("Votre candidature a été envoyée.");
    } catch (requestError) {
      setApplicationError(
        getApiErrorMessage(requestError, "Impossible d’envoyer votre candidature."),
      );
    } finally {
      setApplicationSaving(false);
    }
  };

  useEffect(() => {
    let active = true;
    setSkillGapLoading(true);
    setSkillGapError("");
    developerService
      .getPostSkillGap(id)
      .then((response) => active && setSkillGap(response))
      .catch((requestError) => {
        if (active)
          setSkillGapError(
            getApiErrorMessage(
              requestError,
              "Impossible de consulter le Skill Gap de ce poste.",
            ),
          );
      })
      .finally(() => active && setSkillGapLoading(false));
    return () => {
      active = false;
    };
  }, [id]);

  return (
    <DeveloperLayout>
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-black text-white">Détail du poste</h1>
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
          <section className="mt-8 rounded-2xl border border-violet-300/20 bg-[#151C32] p-5">
            <h3 className="text-xl font-bold text-white">Candidature</h3>
            {applicationLoading ? (
              <p className="mt-3 text-sm text-slate-400">Vérification…</p>
            ) : application ? (
              <div className="mt-3">
                <p className="text-sm text-emerald-300">Vous avez déjà postulé à cette offre.</p>
                <p className="mt-1 text-sm text-[#B6C2D9]">Statut : {application.statut || "ENVOYEE"}</p>
              </div>
            ) : (
              <button
                type="button"
                onClick={applyToPost}
                disabled={applicationSaving}
                className="mt-4 rounded-xl bg-cyan-300 px-5 py-3 font-black text-[#0B1020] disabled:opacity-60"
              >
                {applicationSaving ? "Envoi…" : "Postuler"}
              </button>
            )}
            {applicationMessage && <p role="status" className="mt-3 text-sm text-emerald-300">{applicationMessage}</p>}
            {applicationError && <p role="alert" className="mt-3 text-sm text-red-300">{applicationError}</p>}
          </section>
          <section className="mt-8 rounded-2xl border border-cyan-300/20 bg-[#151C32] p-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-cyan-300">US-W13</p>
                <h3 className="mt-1 text-xl font-bold text-white">Skill Gap du poste</h3>
              </div>
              {skillGap && (
                <span className="text-2xl font-black text-cyan-300">
                  {skillGap.pourcentageCorrespondance}%
                </span>
              )}
            </div>
            {skillGapLoading ? (
              <p className="mt-4 text-sm text-slate-400">Analyse des compétences…</p>
            ) : skillGapError ? (
              <p role="alert" className="mt-4 text-sm text-red-300">{skillGapError}</p>
            ) : skillGap ? (
              <>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-300"
                    style={{ width: `${skillGap.pourcentageCorrespondance}%` }}
                  />
                </div>
                <p className="mt-3 text-sm text-[#B6C2D9]">
                  {skillGap.nombreCompetencesPossedees} compétence(s) possédée(s) sur {skillGap.nombreExigences}.
                </p>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <h4 className="font-bold text-emerald-300">Compétences correspondantes</h4>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {skillGap.competencesCorrespondantes?.length ? (
                        skillGap.competencesCorrespondantes.map((item) => (
                          <span key={item.competenceId} className="rounded-full bg-emerald-400/10 px-3 py-1 text-sm text-emerald-200">
                            {item.competence || item.competenceId}
                          </span>
                        ))
                      ) : (
                        <p className="text-sm text-slate-500">Aucune correspondance.</p>
                      )}
                    </div>
                  </div>
                  <div>
                    <h4 className="font-bold text-amber-300">Compétences à acquérir</h4>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {skillGap.competencesManquantes?.length ? (
                        skillGap.competencesManquantes.map((item) => (
                          <span key={item.competenceId} className="rounded-full bg-amber-400/10 px-3 py-1 text-sm text-amber-200">
                            {item.competence || item.competenceId}
                          </span>
                        ))
                      ) : (
                        <p className="text-sm text-slate-500">Aucune compétence manquante.</p>
                      )}
                    </div>
                  </div>
                </div>
              </>
            ) : null}
          </section>
        </article>
      ) : null}
      </div>
    </DeveloperLayout>
  );
};

export default PostDetail;
