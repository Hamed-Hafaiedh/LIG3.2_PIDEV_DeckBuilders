import { useEffect, useState } from "react";
import { RefreshCw, Search, Users } from "lucide-react";
import organizationService from "../services/organizationService";
import { getApiErrorMessage } from "../api/apiConfig";
import OrganizationLayout from "../components/organization/OrganizationLayout";

const OrganizationTalents = () => {
  const [talents, setTalents] = useState([]);
  const [competences, setCompetences] = useState("");
  const [ville, setVille] = useState("");
  const [disponibilite, setDisponibilite] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadTalents = () => {
    setLoading(true);
    setError("");
    organizationService
      .getTalents({
        competences: competences.trim() || undefined,
        ville: ville.trim() || undefined,
        disponibilite: disponibilite.trim() || undefined,
      })
      .then((response) => setTalents(Array.isArray(response) ? response : []))
      .catch((requestError) =>
        setError(getApiErrorMessage(requestError, "Impossible de charger les talents.")),
      )
      .finally(() => setLoading(false));
  };

  useEffect(loadTalents, []);

  return (
    <OrganizationLayout>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <p className="text-sm font-semibold text-violet-300">Répertoire</p>
        <h1 className="mt-1 text-3xl font-black text-white">Talents</h1>
        <p className="mt-2 text-[#B6C2D9]">
          Filtrez les développeurs publics par compétences, ville et disponibilité.
        </p>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            loadTalents();
          }}
          className="mt-7 grid gap-3 rounded-2xl border border-violet-300/15 bg-[#151C32] p-4 md:grid-cols-3"
        >
          <label className="text-sm font-semibold text-slate-200">
            Compétences
            <span className="relative mt-2 block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input value={competences} onChange={(event) => setCompetences(event.target.value)} placeholder="Java, Spring" className="w-full rounded-xl border border-violet-300/20 bg-white/[0.06] py-3 pl-10 pr-3 text-base text-white outline-none focus:border-violet-300" />
            </span>
          </label>
          <label className="text-sm font-semibold text-slate-200">
            Ville
            <input value={ville} onChange={(event) => setVille(event.target.value)} placeholder="Ex. Tunis" className="mt-2 w-full rounded-xl border border-violet-300/20 bg-white/[0.06] px-3 py-3 text-base text-white outline-none focus:border-violet-300" />
          </label>
          <label className="text-sm font-semibold text-slate-200">
            Disponibilité
            <input value={disponibilite} onChange={(event) => setDisponibilite(event.target.value)} placeholder="Ex. Disponible" className="mt-2 w-full rounded-xl border border-violet-300/20 bg-white/[0.06] px-3 py-3 text-base text-white outline-none focus:border-violet-300" />
          </label>
          <button type="submit" className="rounded-xl bg-violet-400 px-5 py-3 font-black text-[#0B1020] md:col-span-3">
            Filtrer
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
            <button type="button" onClick={loadTalents} className="mx-auto mt-4 flex items-center gap-2 rounded-xl border border-red-300/40 px-4 py-2">
              <RefreshCw size={17} /> Réessayer
            </button>
          </div>
        ) : talents.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-violet-300/25 bg-[#151C32] p-10 text-center">
            <Users className="mx-auto text-violet-300" size={38} />
            <h2 className="mt-3 font-bold">Aucun talent trouvé</h2>
            <p className="mt-2 text-sm text-[#B6C2D9]">Modifiez les filtres pour élargir la recherche.</p>
          </div>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {talents.map((talent) => (
              <article key={talent.id} className="rounded-2xl border border-violet-300/12 bg-[#151C32] p-5">
                {talent.photoUrl ? (
                  <img src={talent.photoUrl} alt="" className="size-16 rounded-2xl object-cover" />
                ) : (
                  <span className="grid size-16 place-items-center rounded-2xl bg-violet-400/15 text-xl font-black text-violet-200">
                    {(talent.prenom || talent.nom || "D").slice(0, 1).toUpperCase()}
                  </span>
                )}
                <h2 className="mt-4 text-lg font-bold text-white">
                  {[talent.prenom, talent.nom].filter(Boolean).join(" ") || "Développeur"}
                </h2>
                <p className="mt-1 text-sm text-violet-200">{talent.titreProfessionnel || "Profil développeur"}</p>
                <p className="mt-2 text-sm text-slate-400">{talent.ville || "Ville non renseignée"} · {talent.disponibilite || "Disponibilité non renseignée"}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {talent.competences?.map((skill) => (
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

export default OrganizationTalents;
