import { useEffect, useMemo, useState } from "react";
import {
  BriefcaseBusiness,
  Inbox,
  Pencil,
  Plus,
  RefreshCw,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import organizationService from "../services/organizationService";
import { getApiErrorMessage } from "../api/apiConfig";
import OrganizationLayout from "../components/organization/OrganizationLayout";

const unwrapPostes = (data) =>
  Array.isArray(data) ? data : data?.postes || data?.content || [];

const OrganizationDashboard = () => {
  const [postes, setPostes] = useState([]);
  const [applicationsByPost, setApplicationsByPost] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [dashboard, setDashboard] = useState(null);

  const loadData = () => {
    setLoading(true);
    setError("");
    Promise.all([organizationService.getDashboard(), organizationService.getPostes()])
      .then(async ([dashboardResponse, response]) => {
        setDashboard(dashboardResponse);
        const ownPostes = unwrapPostes(response);
        setPostes(ownPostes);
        const applicationEntries = await Promise.all(
          ownPostes.map(async (poste) => {
            try {
              const applications = await organizationService.getApplications(poste.id);
              return [poste.id, Array.isArray(applications) ? applications : []];
            } catch {
              return [poste.id, []];
            }
          }),
        );
        setApplicationsByPost(Object.fromEntries(applicationEntries));
      })
      .catch((requestError) =>
        setError(getApiErrorMessage(requestError, "Impossible de charger le tableau de bord.")),
      )
      .finally(() => setLoading(false));
  };

  useEffect(loadData, []);

  const applicationCount =
    dashboard?.newApplications ??
    Object.values(applicationsByPost).reduce(
      (total, applications) => total + applications.length,
      0,
    );

  const activeOffers = dashboard?.activeOffers ?? postes.length;
  const recentPostes = [...postes]
    .sort((a, b) => new Date(b.datePublication || 0) - new Date(a.datePublication || 0))
    .slice(0, 5);

  return (
    <OrganizationLayout>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-violet-300">Espace organisation</p>
            <h1 className="mt-1 text-3xl font-black text-white">Tableau de bord</h1>
          </div>
          <Link
            to="/dashboard/organization/postes"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-400 px-5 py-3 font-black text-[#0B1020] hover:bg-violet-300 focus:outline-none focus-visible:ring-4 focus-visible:ring-violet-300/40"
          >
            <Plus size={18} /> Publier une offre
          </Link>
        </div>

        {loading ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div key={item} className="h-32 animate-pulse rounded-2xl border border-violet-300/10 bg-[#151C32]" />
            ))}
          </div>
        ) : error ? (
          <div role="alert" className="mt-8 rounded-2xl border border-red-400/30 bg-red-400/10 p-6 text-center">
            <p className="text-red-200">{error}</p>
            <button type="button" onClick={loadData} className="mt-4 inline-flex items-center gap-2 rounded-xl border border-red-300/40 px-4 py-2 font-bold">
              <RefreshCw size={17} /> Réessayer
            </button>
          </div>
        ) : (
          <>
            <section className="mt-8 grid gap-4 sm:grid-cols-3">
              <article className="organization-stat">
                <BriefcaseBusiness className="text-violet-300" size={24} />
                <p>Offres actives</p>
                <strong>{activeOffers}</strong>
              </article>
              <article className="organization-stat">
                <Inbox className="text-violet-300" size={24} />
                <p>Nouvelles candidatures</p>
                <strong>{applicationCount}</strong>
              </article>
              <article className="organization-stat">
                <Users className="text-violet-300" size={24} />
                <p>Candidatures suivies</p>
                <strong>{applicationCount}</strong>
              </article>
            </section>

            <section className="mt-6 rounded-2xl border border-violet-300/10 bg-[#151C32] p-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold">Activité récente</h2>
                  <p className="mt-1 text-sm text-[#B6C2D9]">Vos offres récemment publiées.</p>
                </div>
                <Link to="/dashboard/organization/postes" className="text-sm font-bold text-violet-300 hover:text-violet-200">
                  Voir mes offres
                </Link>
              </div>

              {recentPostes.length ? (
                <div className="mt-5 grid gap-3">
                  {recentPostes.map((poste) => (
                    <Link
                      key={poste.id}
                      to={`/dashboard/organization/postes/${poste.id}`}
                      className="flex items-center justify-between gap-4 rounded-xl border border-white/10 p-4 hover:border-violet-300/30"
                    >
                      <div>
                        <h3 className="font-bold">{poste.titre}</h3>
                        <p className="mt-1 text-sm text-slate-400">
                          {(applicationsByPost[poste.id] || []).length} candidature(s)
                          {poste.datePublication
                            ? ` · publié le ${new Date(poste.datePublication).toLocaleDateString("fr-FR")}`
                            : ""}
                        </p>
                      </div>
                      <Pencil size={18} className="shrink-0 text-violet-300" />
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="mt-5 rounded-xl border border-dashed border-violet-300/25 p-8 text-center">
                  <p className="font-bold">Aucune offre pour le moment</p>
                  <p className="mt-2 text-sm text-[#B6C2D9]">Publiez votre première offre pour démarrer le recrutement.</p>
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </OrganizationLayout>
  );
};

export default OrganizationDashboard;
