import { useEffect, useState } from "react";
import { RefreshCw, Search, Users } from "lucide-react";
import organizationService from "../services/organizationService";
import { getApiErrorMessage } from "../api/apiConfig";
import OrganizationLayout from "../components/organization/OrganizationLayout";

const OrganizationDeveloperSearch = () => {
  const [query, setQuery] = useState("");
  const [developers, setDevelopers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const search = (value = query) => {
    setLoading(true);
    setError("");
    organizationService
      .searchDevelopers(value.trim())
      .then((response) => setDevelopers(Array.isArray(response) ? response : []))
      .catch((requestError) =>
        setError(getApiErrorMessage(requestError, "Impossible de rechercher les développeurs.")),
      )
      .finally(() => setLoading(false));
  };

  useEffect(() => search(""), []);

  return (
    <OrganizationLayout>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <p className="text-sm font-semibold text-violet-300">Recherche</p>
        <h1 className="mt-1 text-3xl font-black text-white">Développeurs par compétences</h1>
        <p className="mt-2 text-[#B6C2D9]">Recherchez des profils publics à partir d’une compétence.</p>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            search();
          }}
          className="mt-7 flex gap-3 rounded-2xl border border-violet-300/15 bg-[#151C32] p-4"
        >
          <label className="sr-only" htmlFor="developer-skill-search">Compétence</label>
          <span className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input id="developer-skill-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Ex. Java, Spring, React" className="w-full rounded-xl border border-violet-300/20 bg-white/[0.06] py-3 pl-10 pr-3 text-base text-white outline-none focus:border-violet-300" />
          </span>
          <button type="submit" className="rounded-xl bg-violet-400 px-5 py-3 font-black text-[#0B1020]">
            Rechercher
          </button>
        </form>

        {loading ? (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div key={item} className="h-52 animate-pulse rounded-2xl border border-violet-300/10 bg-[#151C32]" />
            ))}
          </div>
        ) : error ? (
          <div role="alert" className="mt-6 rounded-2xl border border-red-400/30 bg-red-400/10 p-6 text-center text-red-200">
            {error}
            <button type="button" onClick={() => search()} className="mx-auto mt-4 flex items-center gap-2 rounded-xl border border-red-300/40 px-4 py-2">
              <RefreshCw size={17} /> Réessayer
            </button>
          </div>
        ) : developers.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-violet-300/25 bg-[#151C32] p-10 text-center">
            <Users className="mx-auto text-violet-300" size={38} />
            <h2 className="mt-3 font-bold">Aucun développeur trouvé</h2>
            <p className="mt-2 text-sm text-[#B6C2D9]">Essayez une autre compétence.</p>
          </div>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {developers.map((developer) => (
              <article key={developer.id} className="rounded-2xl border border-violet-300/12 bg-[#151C32] p-5">
                {developer.photoUrl ? (
                  <img src={developer.photoUrl} alt="" className="size-16 rounded-2xl object-cover" />
                ) : (
                  <span className="grid size-16 place-items-center rounded-2xl bg-violet-400/15 text-xl font-black text-violet-200">
                    {(developer.prenom || developer.nom || "D").slice(0, 1).toUpperCase()}
                  </span>
                )}
                <h2 className="mt-4 text-lg font-bold text-white">
                  {[developer.prenom, developer.nom].filter(Boolean).join(" ") || "Développeur"}
                </h2>
                <p className="mt-1 text-sm text-violet-200">{developer.titreProfessionnel || "Profil développeur"}</p>
                <p className="mt-2 text-sm text-slate-400">{developer.ville || "Ville non renseignée"} · {developer.disponibilite || "Disponibilité non renseignée"}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {developer.competences?.map((skill) => (
                    <span key={skill} className="rounded-full bg-violet-400/10 px-2.5 py-1 text-xs font-semibold text-violet-200">{skill}</span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </OrganizationLayout>
  );
};

export default OrganizationDeveloperSearch;
