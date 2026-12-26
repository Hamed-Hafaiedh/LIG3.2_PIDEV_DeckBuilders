import { useEffect, useState } from "react";
import { BriefcaseBusiness, MapPin, RefreshCw, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import developerService from "../services/developerService";
import { getApiErrorMessage } from "../api/apiConfig";
import DeveloperLayout from "../components/developer/DeveloperLayout";

const DeveloperDashboard = () => {
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [titre, setTitre] = useState("");
  const [competence, setCompetence] = useState("");
  const [filters, setFilters] = useState({ titre: "", competence: "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [following, setFollowing] = useState([]);

  const loadPosts = () => {
    setLoading(true);
    setError("");
    developerService
      .getFeed({
        page,
        size: 10,
      })
      .then((response) => {
        setPosts(response.content || []);
        setTotalPages(response.totalPages || 0);
      })
      .catch((requestError) =>
        setError(getApiErrorMessage(requestError, "Impossible de charger le fil d’actualité.")),
      )
      .finally(() => setLoading(false));
    developerService
      .getFollowing()
      .then((response) => setFollowing(Array.isArray(response) ? response : []))
      .catch(() => setFollowing([]));
  };

  useEffect(loadPosts, [page, filters]);

  const toggleFollow = async (organizationId) => {
    const isFollowing = following.some(
      (follow) => follow.targetOrganizationId === organizationId,
    );
    if (isFollowing) {
      await developerService.unfollowOrganization(organizationId);
      setFollowing((current) =>
        current.filter((follow) => follow.targetOrganizationId !== organizationId),
      );
    } else {
      const follow = await developerService.followOrganization(organizationId);
      setFollowing((current) => [...current, follow]);
    }
  };

  return (
    <DeveloperLayout>
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <header>
          <p className="text-sm font-semibold text-cyan-300">Fil d’actualités</p>
          <h1 className="mt-1 text-3xl font-black text-white">Accueil</h1>
          <p className="mt-2 text-base text-[#B6C2D9]">Découvrez les offres publiées sur DevOnDeck.</p>
        </header>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            setPage(0);
            setFilters({ titre: titre.trim(), competence: competence.trim() });
          }}
          className="mt-7 grid gap-3 rounded-2xl border border-white/10 bg-[#151C32] p-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto]"
        >
          <label className="text-sm font-semibold text-slate-200">
            Titre
            <span className="relative mt-1 block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input value={titre} onChange={(event) => setTitre(event.target.value)} placeholder="Rechercher par titre" className="w-full rounded-xl border border-white/15 bg-white/[0.06] py-3 pl-10 pr-3 text-base font-normal text-white placeholder:text-slate-500 focus:border-cyan-300 focus:outline-none focus:ring-4 focus:ring-cyan-300/15" />
            </span>
          </label>
          <label className="text-sm font-semibold text-slate-200">
            Compétence
            <input value={competence} onChange={(event) => setCompetence(event.target.value)} placeholder="Ex. Java" className="mt-1 w-full rounded-xl border border-white/15 bg-white/[0.06] px-3 py-3 text-base font-normal text-white placeholder:text-slate-500 focus:border-cyan-300 focus:outline-none focus:ring-4 focus:ring-cyan-300/15" />
          </label>
          <button type="submit" className="rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-400 px-5 py-3 text-[#0B1020] font-black sm:col-span-2 lg:col-span-1 lg:self-end">Rechercher</button>
        </form>

        {loading ? (
          <div className="mt-6 grid gap-4" aria-label="Chargement des offres">
            {[1, 2, 3].map((item) => (
              <div key={item} className="animate-pulse rounded-2xl border border-white/10 bg-[#151C32] p-5">
                <div className="h-5 w-2/3 rounded bg-white/10" />
                <div className="mt-4 h-3 w-full rounded bg-white/10" />
                <div className="mt-2 h-3 w-4/5 rounded bg-white/10" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div role="alert" className="mt-6 rounded-2xl border border-red-400/30 bg-red-400/10 p-6 text-center">
            <p className="text-red-200">{error}</p>
            <button type="button" onClick={loadPosts} className="mt-4 inline-flex items-center gap-2 rounded-xl border border-red-300/40 px-4 py-2 font-bold text-red-100">
              <RefreshCw size={17} /> Réessayer
            </button>
          </div>
        ) : posts.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-white/10 bg-[#151C32] p-10 text-center">
            <BriefcaseBusiness className="mx-auto text-slate-500" size={40} />
            <h2 className="mt-4 text-lg font-bold">Aucune offre trouvée</h2>
            <p className="mt-2 text-[#B6C2D9]">Modifiez votre recherche ou revenez plus tard.</p>
          </div>
        ) : (
          <div className="mt-6 grid gap-4">
            {posts.map((post) => (
              <article key={post.id} className="developer-feed-card rounded-2xl border border-white/10 bg-[#151C32] p-5 shadow-xl">
                <div className="flex items-start gap-4">
                  {post.organisationLogoUrl ? (
                    <img src={post.organisationLogoUrl} alt="" className="size-12 shrink-0 rounded-xl object-cover" />
                  ) : (
                    <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-indigo-500/20 text-lg font-black text-indigo-200">
                      {(post.organisationNom || "O").slice(0, 1).toUpperCase()}
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-300">{post.organisationNom || "Organisation non renseignée"}</p>
                    {post.organisationId && (
                      <button
                        type="button"
                        onClick={() => toggleFollow(post.organisationId)}
                        className="mt-2 rounded-lg border border-violet-300/30 px-3 py-1 text-xs font-bold text-violet-200"
                      >
                        {following.some((follow) => follow.targetOrganizationId === post.organisationId)
                          ? "Abonné"
                          : "Suivre"}
                      </button>
                    )}
                    {post.datePublication && <p className="mt-0.5 text-xs text-slate-500">Publié le {new Date(post.datePublication).toLocaleDateString("fr-FR")}</p>}
                    <h2 className="mt-3 text-xl font-bold text-white">{post.titre}</h2>
                    <p className="mt-2 line-clamp-3 text-base leading-6 text-[#B6C2D9]">{post.description}</p>
                    {post.competences?.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {post.competences.map((skill) => <span key={skill} className="rounded-full bg-cyan-300/10 px-3 py-1 text-sm font-semibold text-cyan-200">{skill}</span>)}
                      </div>
                    )}
                    <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-slate-400">
                      <span className="flex items-center gap-2"><MapPin size={16} /> {post.localisation || "Localisation non renseignée"}</span>
                      {post.typeContrat && <span>· {post.typeContrat}</span>}
                      {post.teletravail && <span>· Télétravail possible</span>}
                    </div>
                    {post.type === "OFFER" && (
                      <button type="button" onClick={() => navigate(`/dashboard/developer/postes/${post.id}`)} className="mt-5 rounded-xl border border-cyan-300/40 px-4 py-2 text-sm font-bold text-cyan-200 hover:bg-cyan-300/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300">Voir plus</button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="mt-6 flex items-center justify-center gap-3">
            <button type="button" disabled={page === 0} onClick={() => setPage((current) => current - 1)} className="rounded-lg border border-white/15 px-3 py-2 disabled:opacity-40">Précédent</button>
            <span className="text-sm text-slate-300">Page {page + 1} sur {totalPages}</span>
            <button type="button" disabled={page + 1 >= totalPages} onClick={() => setPage((current) => current + 1)} className="rounded-lg border border-white/15 px-3 py-2 disabled:opacity-40">Suivant</button>
          </div>
        )}
      </div>
    </DeveloperLayout>
  );
};

export default DeveloperDashboard;
