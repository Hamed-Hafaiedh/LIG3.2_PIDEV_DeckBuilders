import { useEffect, useState } from "react";
import { Code2, UserRound } from "lucide-react";
import authService from "../services/authService";
import developerService from "../services/developerService";
import { getApiErrorMessage } from "../api/apiConfig";
import Alert from "../components/common/Alert";
import DashboardLayout from "../components/common/DashboardLayout";
import BiographieEditor from "../components/developer/BiographieEditor";
import ProfilForm from "../components/developer/ProfilForm";
import { useAuth } from "../hooks/useAuth";

/**
 * Tableau de bord développeur : affiche le résumé du compte,
 * l'éditeur de biographie et le formulaire de modification du profil/compétences.
 */
const DeveloperDashboard = () => {
  const { currentUser, updateCurrentUser } = useAuth();
  const [profil, setProfil] = useState(null);
  const [catalogue, setCatalogue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    const loadDeveloperData = async () => {
      setLoading(true);
      setLoadError(null);
      try {
        const [userData, profilProData, catalogueData] = await Promise.all([
          authService.getProfile(),
          developerService.getProfessionalProfile(),
          developerService.getCatalogueCompetences(),
        ]);
        setProfil({
          nom: userData.nom || "",
          prenom: userData.prenom || "",
          email: userData.email || "",
          adresse: userData.adresse || "",
          ville: userData.ville || "",
          biographie: profilProData.biographie || "",
          langagesPrincipaux: profilProData.langagesPrincipaux || [],
          competencesSupplementaires:
            profilProData.competencesSupplementaires || [],
        });
        setCatalogue(Array.isArray(catalogueData) ? catalogueData : []);
      } catch (error) {
        setLoadError(
          getApiErrorMessage(
            error,
            "Impossible de charger votre profil et le catalogue des compétences.",
          ),
        );
      } finally {
        setLoading(false);
      }
    };

    loadDeveloperData();
  }, []);

  const syncUserState = (updatedProfil) => {
    setProfil(updatedProfil);
    updateCurrentUser({
      nom: updatedProfil.nom,
      prenom: updatedProfil.prenom,
      adresse: updatedProfil.adresse,
      ville: updatedProfil.ville,
      bio: updatedProfil.biographie,
      languages: updatedProfil.langagesPrincipaux,
      skills: updatedProfil.competencesSupplementaires,
    });
  };

  const handleSaveBiographie = async (biographie) => {
    try {
      const updated = await developerService.updateMonProfil({ biographie });
      syncUserState(updated);
    } catch (error) {
      throw new Error(
        getApiErrorMessage(error, "Impossible d'enregistrer la biographie."),
        { cause: error },
      );
    }
  };

  const handleSaveProfil = async (profilPayload) => {
    try {
      const updated = await developerService.updateMonProfil(profilPayload);
      syncUserState(updated);
    } catch (error) {
      throw new Error(
        getApiErrorMessage(error, "Impossible d'enregistrer le profil."),
        { cause: error },
      );
    }
  };

  const displayProfil = profil || {
    nom: currentUser?.nom || "",
    prenom: currentUser?.prenom || "",
    email: currentUser?.email || "",
    adresse: currentUser?.adresse || "",
    ville: currentUser?.ville || "",
    biographie: currentUser?.bio || "",
    langagesPrincipaux: currentUser?.languages || [],
    competencesSupplementaires: currentUser?.skills || [],
  };

  return (
    <DashboardLayout
      title="Mon espace développeur"
      subtitle="Gérez votre compte, rédigez votre biographie et sélectionnez vos compétences."
      icon={Code2}
    >
      {loadError && <Alert type="error">{loadError}</Alert>}

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 shadow-sm">
          Chargement de votre profil et du catalogue des compétences…
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
          {/* Colonne gauche : résumé du compte et des compétences */}
          <section className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-cyan-50 text-brand-800">
                <UserRound size={20} />
              </span>
              <div>
                <h2 className="font-bold text-brand-900">Mes informations</h2>
                <p className="text-sm text-slate-500">Compte développeur</p>
              </div>
            </div>

            <dl className="space-y-4 text-sm">
              <div>
                <dt className="font-semibold text-slate-500">Nom complet</dt>
                <dd className="mt-1 text-slate-800">
                  {displayProfil.prenom} {displayProfil.nom}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-slate-500">E-mail</dt>
                <dd className="mt-1 text-slate-800">{displayProfil.email}</dd>
              </div>
              <div>
                <dt className="font-semibold text-slate-500">Adresse</dt>
                <dd className="mt-1 text-slate-800">
                  {displayProfil.adresse || "Non renseignée"}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-slate-500">Ville</dt>
                <dd className="mt-1 text-slate-800">
                  {displayProfil.ville || "Non renseignée"}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-slate-500">
                  Langages principaux
                </dt>
                <dd className="mt-1.5 flex flex-wrap gap-1.5">
                  {displayProfil.langagesPrincipaux?.length > 0 ? (
                    displayProfil.langagesPrincipaux.map((lang) => (
                      <span
                        key={lang}
                        className="rounded-full bg-brand-800 px-2.5 py-0.5 text-xs font-semibold text-white"
                      >
                        {lang}
                      </span>
                    ))
                  ) : (
                    <span className="text-slate-400">Aucun sélectionné</span>
                  )}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-slate-500">
                  Compétences supplémentaires
                </dt>
                <dd className="mt-1.5 flex flex-wrap gap-1.5">
                  {displayProfil.competencesSupplementaires?.length > 0 ? (
                    displayProfil.competencesSupplementaires.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full bg-cyan-50 px-2.5 py-0.5 text-xs font-semibold text-brand-900"
                      >
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span className="text-slate-400">Aucune sélectionnée</span>
                  )}
                </dd>
              </div>
            </dl>
          </section>

          {/* Colonne droite : éditeur de biographie + formulaire profil */}
          <div className="space-y-6">
            <BiographieEditor
              initialBio={displayProfil.biographie || ""}
              onSave={handleSaveBiographie}
            />

            <ProfilForm
              initialProfil={displayProfil}
              catalogue={catalogue}
              onSave={handleSaveProfil}
            />
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default DeveloperDashboard;
