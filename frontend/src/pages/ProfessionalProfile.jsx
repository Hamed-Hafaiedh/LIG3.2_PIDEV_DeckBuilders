import { useEffect, useState } from "react";
import { BriefcaseBusiness, MapPin, Pencil } from "lucide-react";
import { Link } from "react-router-dom";
import authService from "../services/authService";
import developerService from "../services/developerService";
import { getApiErrorMessage } from "../api/apiConfig";
import DeveloperLayout from "../components/developer/DeveloperLayout";

const ProfessionalProfile = () => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([authService.getProfile(), developerService.getProfessionalProfile()])
      .then(([userData, profileData]) => {
        setUser(userData);
        setProfile(profileData);
      })
      .catch((requestError) =>
        setError(getApiErrorMessage(requestError, "Impossible de charger votre profil.")),
      )
      .finally(() => setLoading(false));
  }, []);

  const fullName =
    `${user?.prenom ?? ""} ${user?.nom ?? ""}`.trim() || user?.email || "Développeur";
  const initials = fullName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
  const location = [user?.adresse, user?.ville].filter(Boolean).join(", ");
  const fieldsCount = [
    user?.prenom,
    user?.nom,
    user?.ville,
    profile?.biographie,
    profile?.langagesPrincipaux?.length,
    profile?.competencesSupplementaires?.length,
  ].filter(Boolean).length;
  const completion = Math.round((fieldsCount / 6) * 100);

  return (
    <DeveloperLayout>
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        {loading ? (
          <p className="text-slate-400">Chargement du profil…</p>
        ) : error ? (
          <p role="alert" className="rounded-xl border border-red-400/30 bg-red-400/10 p-4 text-red-200">{error}</p>
        ) : (
          <>
            <section className="overflow-hidden rounded-3xl border border-white/10 bg-[#151C32]">
              <div className="h-28 bg-gradient-to-r from-indigo-500/40 via-violet-500/20 to-cyan-400/30" />
              <div className="-mt-14 px-6 pb-6 sm:px-8">
                <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-end">
                  <span className="grid size-28 place-items-center rounded-3xl border-4 border-[#151C32] bg-gradient-to-br from-indigo-500 to-cyan-400 text-3xl font-black text-white">{initials || "D"}</span>
                  <div className="flex-1 pb-1">
                    <h1 className="text-3xl font-black text-white">{fullName}</h1>
                    <p className="mt-1 text-base text-[#B6C2D9]">Développeur</p>
                    <p className="mt-2 flex items-center gap-2 text-sm text-slate-300"><MapPin size={16} />{location || "Localisation non renseignée"}</p>
                  </div>
                  <Link to="/dashboard/developer/modifier" className="inline-flex items-center gap-2 rounded-xl bg-cyan-300 px-4 py-2.5 font-black text-[#0B1020] focus:outline-none focus-visible:ring-4 focus-visible:ring-cyan-300/40">
                    <Pencil size={17} /> Modifier mon profil
                  </Link>
                </div>
              </div>
            </section>

            <section className="mt-5 rounded-2xl border border-white/10 bg-[#151C32] p-5">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-bold">Complétude du profil</h2>
                <span className="text-sm font-bold text-cyan-300">{completion}%</span>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-300" style={{ width: `${completion}%` }} /></div>
              {completion < 100 && <p className="mt-3 text-sm text-[#B6C2D9]">Ajoutez les informations manquantes pour améliorer votre profil.</p>}
            </section>

            <div className="mt-5 grid gap-5 lg:grid-cols-2">
              <section className="rounded-2xl border border-white/10 bg-[#151C32] p-6">
                <h2 className="text-xl font-bold">Biographie</h2>
                <p className="mt-3 whitespace-pre-wrap text-base leading-7 text-[#B6C2D9]">{profile?.biographie || "Aucune biographie renseignée."}</p>
              </section>
              <section className="rounded-2xl border border-white/10 bg-[#151C32] p-6">
                <h2 className="text-xl font-bold">Compétences</h2>
                <div className="mt-4">
                  <h3 className="text-sm font-semibold text-slate-300">Langages principaux</h3>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {profile?.langagesPrincipaux?.length ? profile.langagesPrincipaux.map((item) => <span key={item} className="rounded-full bg-cyan-300/10 px-3 py-1 text-sm font-semibold text-cyan-200">{item}</span>) : <p className="text-sm text-slate-500">Aucun langage renseigné.</p>}
                  </div>
                </div>
                <div className="mt-5">
                  <h3 className="text-sm font-semibold text-slate-300">Compétences supplémentaires</h3>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {profile?.competencesSupplementaires?.length ? profile.competencesSupplementaires.map((item) => <span key={item} className="rounded-full bg-indigo-400/15 px-3 py-1 text-sm font-semibold text-indigo-200">{item}</span>) : <p className="text-sm text-slate-500">Aucune compétence renseignée.</p>}
                  </div>
                </div>
              </section>
            </div>

            <section className="mt-5 rounded-2xl border border-white/10 bg-[#151C32] p-6">
              <h2 className="flex items-center gap-2 text-xl font-bold"><BriefcaseBusiness size={20} className="text-cyan-300" /> Informations professionnelles</h2>
              <p className="mt-3 text-base text-[#B6C2D9]">Expérience, formation, projets, langues, certifications, liens et préférences d’emploi ne sont pas encore disponibles dans les données actuelles.</p>
            </section>
          </>
        )}
      </div>
    </DeveloperLayout>
  );
};

export default ProfessionalProfile;
