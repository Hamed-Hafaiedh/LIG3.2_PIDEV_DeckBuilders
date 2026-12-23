import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import developerService from "../services/developerService";
import { getApiErrorMessage } from "../api/apiConfig";
import Alert from "../components/common/Alert";
import DeveloperLayout from "../components/developer/DeveloperLayout";

const PostsList = () => {
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [titre, setTitre] = useState("");
  const [competence, setCompetence] = useState("");
  const [filters, setFilters] = useState({ titre: "", competence: "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    developerService
      .getPosts({
        page,
        size: 10,
        titre: filters.titre || undefined,
        competence: filters.competence || undefined,
        sort: "datePublication,DESC",
      })
      .then((response) => {
        if (!active) return;
        setPosts(response.content || []);
        setTotalPages(response.totalPages || 0);
      })
      .catch((requestError) => {
        if (active) setError(getApiErrorMessage(requestError, "Impossible de charger les postes."));
      })
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [page, filters]);

  return (
    <DeveloperLayout>
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <h1 className="text-3xl font-black text-white">Postes publiés</h1>
        <p className="mt-2 text-[#B6C2D9]">Consultez les offres et recherchez celles qui correspondent à vos compétences.</p>
      <div className="mt-6">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setPage(0);
          setFilters({ titre: titre.trim(), competence: competence.trim() });
        }}
        className="mb-6 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-[1fr_1fr_auto]"
      >
        <label className="text-sm font-semibold text-slate-700">
          Titre
          <input
            value={titre}
            onChange={(event) => setTitre(event.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-normal"
            placeholder="Rechercher par titre"
          />
        </label>
        <label className="text-sm font-semibold text-slate-700">
          Compétence
          <input
            value={competence}
            onChange={(event) => setCompetence(event.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-normal"
            placeholder="Ex. Java"
          />
        </label>
        <button type="submit" className="mt-auto inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-brand-800 px-4 font-bold text-white">
          <Search size={17} /> Rechercher
        </button>
      </form>

      {error && <Alert type="error" text={error} />}
      {loading ? (
        <p className="text-slate-500">Chargement des postes...</p>
      ) : posts.length === 0 ? (
        <p className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-500">Aucun poste trouvé.</p>
      ) : (
        <div className="grid gap-4">
          {posts.map((post) => (
            <article
              key={post.id}
              className="cursor-pointer rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-cyan-300"
              onClick={() => navigate(`/dashboard/developer/postes/${post.id}`)}
            >
              <h2 className="text-lg font-bold text-brand-900">{post.titre}</h2>
              {post.datePublication && (
                <p className="mt-1 text-xs text-slate-500">
                  Publié le {new Date(post.datePublication).toLocaleDateString("fr-FR")}
                </p>
              )}
              <p className="mt-3 text-sm text-slate-600">{post.description}</p>
              {post.competences?.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {post.competences.map((skill) => (
                    <span key={skill} className="rounded-full bg-cyan-50 px-3 py-1 text-xs font-semibold text-brand-800">{skill}</span>
                  ))}
                </div>
              )}
              <span className="mt-4 inline-block text-sm font-bold text-brand-800">Voir le détail</span>
            </article>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-3">
          <button type="button" disabled={page === 0} onClick={() => setPage((current) => current - 1)} className="rounded-lg border px-3 py-2 disabled:opacity-40">Précédent</button>
          <span className="text-sm text-slate-600">Page {page + 1} sur {totalPages}</span>
          <button type="button" disabled={page + 1 >= totalPages} onClick={() => setPage((current) => current + 1)} className="rounded-lg border px-3 py-2 disabled:opacity-40">Suivant</button>
        </div>
      )}
      </div>
      </div>
    </DeveloperLayout>
  );
};

export default PostsList;
