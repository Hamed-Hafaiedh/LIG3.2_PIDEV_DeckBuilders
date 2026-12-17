import { useState } from "react";
import { Check, Code2, Plus, Save, X } from "lucide-react";
import Alert from "../common/Alert";

export const MAX_LANGAGES_PRINCIPAUX = 5;

const categoryLabels = {
  LANGAGE: "Langage",
  FRAMEWORK: "Framework",
  BIBLIOTHEQUE: "Bibliothèque",
};

/**
 * Formulaire de modification du compte et du profil développeur (DOD-5, DOD-12, DOD-137).
 * Permet de modifier les informations personnelles, jusqu'à 5 langages principaux
 * (catégorie LANGAGE) et des compétences supplémentaires issues du catalogue.
 */
const ProfilForm = ({ initialProfil, catalogue = [], onSave }) => {
  const [nom, setNom] = useState(initialProfil?.nom || "");
  const [prenom, setPrenom] = useState(initialProfil?.prenom || "");
  const [adresse, setAdresse] = useState(initialProfil?.adresse || "");
  const [ville, setVille] = useState(initialProfil?.ville || "");
  const [langagesPrincipaux, setLangagesPrincipaux] = useState(
    initialProfil?.langagesPrincipaux || [],
  );
  const [competencesSupplementaires, setCompetencesSupplementaires] = useState(
    initialProfil?.competencesSupplementaires || [],
  );

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  // Seules les compétences de catégorie LANGAGE peuvent être choisies comme langages principaux
  const availableLanguages = catalogue.filter(
    (skill) => skill.type === "LANGAGE",
  );

  // Les compétences supplémentaires peuvent venir de tout le catalogue (hors langages déjà principaux)
  const availableAdditionalSkills = catalogue.filter(
    (skill) => !langagesPrincipaux.includes(skill.nom),
  );

  const languageLimitReached =
    langagesPrincipaux.length >= MAX_LANGAGES_PRINCIPAUX;

  const toggleMainLanguage = (skillName) => {
    setFeedback(null);

    if (langagesPrincipaux.includes(skillName)) {
      setLangagesPrincipaux((previous) =>
        previous.filter((item) => item !== skillName),
      );
      return;
    }

    if (langagesPrincipaux.length >= MAX_LANGAGES_PRINCIPAUX) {
      setFeedback({
        type: "error",
        text: `Vous ne pouvez pas sélectionner plus de ${MAX_LANGAGES_PRINCIPAUX} langages principaux.`,
      });
      return;
    }

    setLangagesPrincipaux((previous) => [...previous, skillName]);
    // Si la compétence était dans les compétences supplémentaires, on la retire pour éviter les doublons
    setCompetencesSupplementaires((previous) =>
      previous.filter((item) => item !== skillName),
    );
  };

  const toggleAdditionalSkill = (skillName) => {
    setFeedback(null);

    if (competencesSupplementaires.includes(skillName)) {
      setCompetencesSupplementaires((previous) =>
        previous.filter((item) => item !== skillName),
      );
      return;
    }

    setCompetencesSupplementaires((previous) => [...previous, skillName]);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFeedback(null);

    if (!nom.trim() || !prenom.trim()) {
      setFeedback({
        type: "error",
        text: "Le nom et le prénom sont obligatoires.",
      });
      return;
    }

    if (langagesPrincipaux.length > MAX_LANGAGES_PRINCIPAUX) {
      setFeedback({
        type: "error",
        text: `Maximum ${MAX_LANGAGES_PRINCIPAUX} langages principaux autorisés.`,
      });
      return;
    }

    setSaving(true);
    try {
      await onSave({
        nom: nom.trim(),
        prenom: prenom.trim(),
        adresse: adresse.trim(),
        ville: ville.trim(),
        langagesPrincipaux,
        competencesSupplementaires,
      });
      setFeedback({
        type: "success",
        text: "Votre compte et vos compétences ont été enregistrés.",
      });
    } catch (error) {
      setFeedback({
        type: "error",
        text: error.message || "Impossible d'enregistrer les modifications.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-5 flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-xl bg-cyan-50 text-brand-800">
          <Code2 size={20} />
        </span>
        <div>
          <h2 className="text-lg font-bold text-brand-900">
            Compte et compétences
          </h2>
          <p className="text-sm text-slate-500">
            Modifiez vos informations personnelles et sélectionnez vos
            compétences depuis le catalogue.
          </p>
        </div>
      </div>

      {feedback && <Alert type={feedback.type}>{feedback.text}</Alert>}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Informations personnelles (DOD-5 / DOD-12) */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="profil-prenom"
              className="mb-1.5 block text-sm font-semibold text-slate-700"
            >
              Prénom
            </label>
            <input
              id="profil-prenom"
              type="text"
              value={prenom}
              onChange={(event) => setPrenom(event.target.value)}
              placeholder="Votre prénom"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none transition focus:border-accent focus:bg-white focus:ring-4 focus:ring-cyan-100"
            />
          </div>

          <div>
            <label
              htmlFor="profil-nom"
              className="mb-1.5 block text-sm font-semibold text-slate-700"
            >
              Nom
            </label>
            <input
              id="profil-nom"
              type="text"
              value={nom}
              onChange={(event) => setNom(event.target.value)}
              placeholder="Votre nom"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none transition focus:border-accent focus:bg-white focus:ring-4 focus:ring-cyan-100"
            />
          </div>

          <div>
            <label
              htmlFor="profil-adresse"
              className="mb-1.5 block text-sm font-semibold text-slate-700"
            >
              Adresse
            </label>
            <input
              id="profil-adresse"
              type="text"
              value={adresse}
              onChange={(event) => setAdresse(event.target.value)}
              placeholder="Votre adresse"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none transition focus:border-accent focus:bg-white focus:ring-4 focus:ring-cyan-100"
            />
          </div>

          <div>
            <label
              htmlFor="profil-ville"
              className="mb-1.5 block text-sm font-semibold text-slate-700"
            >
              Ville
            </label>
            <input
              id="profil-ville"
              type="text"
              value={ville}
              onChange={(event) => setVille(event.target.value)}
              placeholder="Votre ville"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none transition focus:border-accent focus:bg-white focus:ring-4 focus:ring-cyan-100"
            />
          </div>
        </div>

        {/* Sélection des langages principaux (max 5, catégorie LANGAGE) */}
        <div>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <label className="text-sm font-semibold text-slate-700">
              Langages principaux (catégorie LANGAGE)
            </label>
            <span
              className={`text-xs font-semibold ${
                languageLimitReached ? "text-amber-700" : "text-slate-500"
              }`}
            >
              {langagesPrincipaux.length} / {MAX_LANGAGES_PRINCIPAUX} sélectionnés
            </span>
          </div>

          {/* Langages actuellement sélectionnés */}
          <div className="mb-3 flex min-h-10 flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
            {langagesPrincipaux.length > 0 ? (
              langagesPrincipaux.map((lang) => (
                <span
                  key={lang}
                  className="inline-flex items-center gap-1.5 rounded-full bg-brand-800 px-3 py-1 text-xs font-semibold text-white"
                >
                  {lang}
                  <button
                    type="button"
                    onClick={() => toggleMainLanguage(lang)}
                    aria-label={`Retirer ${lang}`}
                    className="rounded-full p-0.5 text-white/80 hover:bg-white/20 hover:text-white"
                  >
                    <X size={13} />
                  </button>
                </span>
              ))
            ) : (
              <span className="text-xs text-slate-400">
                Aucun langage principal sélectionné.
              </span>
            )}
          </div>

          {languageLimitReached && (
            <p className="mb-2 text-xs font-medium text-amber-700">
              Limite de {MAX_LANGAGES_PRINCIPAUX} langages atteinte. Retirez-en un
              pour en choisir un autre.
            </p>
          )}

          {/* Choix depuis le catalogue LANGAGE */}
          {availableLanguages.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {availableLanguages.map((skill) => {
                const isSelected = langagesPrincipaux.includes(skill.nom);
                const isDisabled = !isSelected && languageLimitReached;
                return (
                  <button
                    key={skill.id || skill.nom}
                    type="button"
                    disabled={isDisabled}
                    onClick={() => toggleMainLanguage(skill.nom)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                      isSelected
                        ? "border-brand-800 bg-cyan-50 text-brand-900"
                        : "border-slate-200 bg-white text-slate-700 hover:border-brand-700 hover:bg-slate-50"
                    } disabled:cursor-not-allowed disabled:opacity-45`}
                  >
                    {isSelected ? <Check size={13} /> : <Plus size={13} />}
                    {skill.nom}
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-slate-500">
              Aucun langage disponible dans le catalogue.
            </p>
          )}
        </div>

        {/* Sélection des compétences supplémentaires */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label className="text-sm font-semibold text-slate-700">
              Compétences supplémentaires
            </label>
            <span className="text-xs font-medium text-slate-500">
              {competencesSupplementaires.length} sélectionnée(s)
            </span>
          </div>

          {/* Compétences supplémentaires sélectionnées */}
          <div className="mb-3 flex min-h-10 flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
            {competencesSupplementaires.length > 0 ? (
              competencesSupplementaires.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 rounded-full bg-cyan-100 px-3 py-1 text-xs font-semibold text-brand-900"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => toggleAdditionalSkill(skill)}
                    aria-label={`Retirer ${skill}`}
                    className="rounded-full p-0.5 text-brand-800/70 hover:bg-cyan-200 hover:text-brand-900"
                  >
                    <X size={13} />
                  </button>
                </span>
              ))
            ) : (
              <span className="text-xs text-slate-400">
                Aucune compétence supplémentaire sélectionnée.
              </span>
            )}
          </div>

          {availableAdditionalSkills.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {availableAdditionalSkills.map((skill) => {
                const isSelected = competencesSupplementaires.includes(
                  skill.nom,
                );
                return (
                  <button
                    key={skill.id || skill.nom}
                    type="button"
                    onClick={() => toggleAdditionalSkill(skill.nom)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                      isSelected
                        ? "border-accent bg-cyan-50 text-brand-900"
                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    {isSelected ? <Check size={13} /> : <Plus size={13} />}
                    <span>{skill.nom}</span>
                    {skill.type && (
                      <span className="text-[10px] font-normal text-slate-400">
                        ({categoryLabels[skill.type] || skill.type})
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-slate-500">
              Aucune compétence disponible dans le catalogue.
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-800 px-5 py-3 text-sm font-bold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Save size={17} />
          {saving ? "Enregistrement…" : "Enregistrer le profil"}
        </button>
      </form>
    </section>
  );
};

export default ProfilForm;
