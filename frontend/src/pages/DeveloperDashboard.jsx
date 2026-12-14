import { useState } from "react";
import { Code2, Save, UserRound } from "lucide-react";
import developerService from "../services/developerService";
import { getApiErrorMessage } from "../api/apiConfig";
import Alert from "../components/common/Alert";
import DashboardLayout from "../components/common/DashboardLayout";
import { useAuth } from "../hooks/useAuth";

const emptyLanguages = ["", "", "", "", ""];

const DeveloperDashboard = () => {
  const { currentUser } = useAuth();
  const [profile, setProfile] = useState({
    bio: currentUser?.bio || "",
    languages: [...(currentUser?.languages || []), ...emptyLanguages].slice(
      0,
      5,
    ),
    skills: currentUser?.skills || [],
  });
  const [extraSkills, setExtraSkills] = useState(
    (currentUser?.skills || []).join(", "),
  );
  const [message, setMessage] = useState(null);
  const [saving, setSaving] = useState(false);

  const updateLanguage = (index, value) =>
    setProfile((previous) => ({
      ...previous,
      languages: previous.languages.map((language, currentIndex) =>
        currentIndex === index ? value : language,
      ),
    }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setMessage(null);
    const skills = extraSkills
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean);
    const payload = {
      bio: profile.bio,
      languages: profile.languages.filter(Boolean),
      skills,
    };
    try {
      await developerService.updateProfile(payload);
      setMessage({
        type: "success",
        text: "Votre profil professionnel a été enregistré.",
      });
    } catch (error) {
      setMessage({
        text: getApiErrorMessage(error, "Impossible d’enregistrer le profil."),
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      title="Mon espace développeur"
      subtitle="Créez votre profil professionnel et renseignez vos compétences du Sprint 1."
      icon={Code2}
    >
      <div className="grid gap-6 lg:grid-cols-[1fr_1.25fr]">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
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
                {currentUser?.prenom} {currentUser?.nom}
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-500">E-mail</dt>
              <dd className="mt-1 text-slate-800">{currentUser?.email}</dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-500">Ville</dt>
              <dd className="mt-1 text-slate-800">
                {currentUser?.ville || "Non renseignée"}
              </dd>
            </div>
          </dl>
        </section>
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-brand-900">
            Profil professionnel
          </h2>
          <p className="mb-5 mt-1 text-sm text-slate-500">
            Ajoutez vos 5 langages principaux et vos compétences
            complémentaires.
          </p>
          {message && <Alert type={message.type}>{message.text}</Alert>}
          <form onSubmit={handleSubmit}>
            <label
              className="mb-1.5 block text-sm font-semibold text-slate-700"
              htmlFor="bio"
            >
              Présentation
            </label>
            <textarea
              id="bio"
              value={profile.bio}
              onChange={(event) =>
                setProfile((previous) => ({
                  ...previous,
                  bio: event.target.value,
                }))
              }
              rows="3"
              placeholder="Présentez votre expérience et vos objectifs…"
              className="mb-5 w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-accent focus:bg-white focus:ring-4 focus:ring-cyan-100"
            />
            <fieldset>
              <legend className="mb-2 text-sm font-semibold text-slate-700">
                5 langages principaux
              </legend>
              <div className="grid gap-3 sm:grid-cols-2">
                {profile.languages.map((language, index) => (
                  <input
                    key={`language-${index}`}
                    value={language}
                    onChange={(event) =>
                      updateLanguage(index, event.target.value)
                    }
                    placeholder={`Langage ${index + 1}`}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-accent focus:bg-white focus:ring-4 focus:ring-cyan-100"
                  />
                ))}
              </div>
            </fieldset>
            <label
              className="mb-1.5 mt-5 block text-sm font-semibold text-slate-700"
              htmlFor="skills"
            >
              Compétences supplémentaires
            </label>
            <input
              id="skills"
              value={extraSkills}
              onChange={(event) => setExtraSkills(event.target.value)}
              placeholder="Git, Docker, Agile (séparées par des virgules)"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-accent focus:bg-white focus:ring-4 focus:ring-cyan-100"
            />
            <button
              type="submit"
              disabled={saving}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-800 px-5 py-3 text-sm font-bold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save size={17} />
              {saving ? "Enregistrement…" : "Enregistrer le profil"}
            </button>
          </form>
        </section>
      </div>
    </DashboardLayout>
  );
};

export default DeveloperDashboard;
