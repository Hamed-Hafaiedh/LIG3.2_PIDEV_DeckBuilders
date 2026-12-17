import { useEffect, useState } from "react";
import { Code2, Pencil, UserRound } from "lucide-react";
import { Link } from "react-router-dom";
import DashboardLayout from "../components/common/DashboardLayout";
import developerService from "../services/developerService";
import { getApiErrorMessage } from "../api/apiConfig";

const hasProfileContent = (profile) =>
  Boolean(
    profile?.biographie?.trim() ||
      profile?.langagesPrincipaux?.length ||
      profile?.competencesSupplementaires?.length,
  );

const ProfessionalProfile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    developerService
      .getProfessionalProfile()
      .then((result) => {
        if (active) setProfile(result);
      })
      .catch((requestError) => {
        if (active)
          setError(
            getApiErrorMessage(
              requestError,
              "Impossible de charger le profil professionnel.",
            ),
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <DashboardLayout
      title="Profil professionnel"
      subtitle="Consultez les informations affichées sur votre profil développeur."
      icon={UserRound}
    >
      {loading && (
        <p className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-500">
          Chargement du profil…
        </p>
      )}
      {!loading && error && (
        <p role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">
          {error}
        </p>
      )}
      {!loading && !error && !hasProfileContent(profile) && (
        <section className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <Code2 className="mx-auto text-slate-300" size={42} />
          <h2 className="mt-4 text-lg font-bold text-brand-900">
            Profil professionnel non renseigné
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Ajoutez votre présentation, vos langages principaux et vos
            compétences complémentaires.
          </p>
          <Link
            to="/dashboard/developer"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-800 px-4 py-2.5 text-sm font-bold text-white"
          >
            <Pencil size={16} />
            Renseigner mon profil
          </Link>
        </section>
      )}
      {!loading && !error && hasProfileContent(profile) && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-brand-900">Présentation</h2>
          <p className="mt-2 whitespace-pre-wrap text-slate-700">
            {profile.biographie || "Aucune présentation renseignée."}
          </p>
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            <div>
              <h3 className="font-bold text-brand-900">Langages principaux</h3>
              {profile.langagesPrincipaux?.length ? (
                <ul className="mt-3 flex flex-wrap gap-2">
                  {profile.langagesPrincipaux.map((language) => (
                    <li
                      key={language}
                      className="rounded-full bg-cyan-50 px-3 py-1 text-sm font-semibold text-brand-800"
                    >
                      {language}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-slate-500">Aucun langage renseigné.</p>
              )}
            </div>
            <div>
              <h3 className="font-bold text-brand-900">
                Compétences supplémentaires
              </h3>
              {profile.competencesSupplementaires?.length ? (
                <ul className="mt-3 flex flex-wrap gap-2">
                  {profile.competencesSupplementaires.map((skill) => (
                    <li
                      key={skill}
                      className="rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-700"
                    >
                      {skill}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-slate-500">
                  Aucune compétence renseignée.
                </p>
              )}
            </div>
          </div>
        </section>
      )}
    </DashboardLayout>
  );
};

export default ProfessionalProfile;
