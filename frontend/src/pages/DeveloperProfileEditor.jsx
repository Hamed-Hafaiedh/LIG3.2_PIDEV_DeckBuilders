import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  ChevronRight,
  ExternalLink,
  Plus,
  Save,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import DeveloperLayout from "../components/developer/DeveloperLayout";
import developerService from "../services/developerService";
import { getApiErrorMessage } from "../api/apiConfig";

const emptyForm = {
  nom: "",
  prenom: "",
  adresse: "",
  ville: "",
  telephone: "",
  titreProfessionnel: "",
  disponibilite: "",
  photoUrl: "",
  cvUrl: "",
  biographie: "",
  langagesPrincipaux: [],
  competencesSupplementaires: [],
  experiences: [],
  formations: [],
  projets: [],
  langues: [],
  certifications: [],
  liens: { github: "", linkedin: "", portfolio: "" },
  preferencesEmploi: {
    roleSouhaite: "",
    typeContrat: "",
    modeTravail: "",
    localisation: "",
    salaireAttendu: "",
    salairePrivé: false,
  },
};

const clone = (value) => JSON.parse(JSON.stringify(value));

const navItems = [
  ["personnelles", "Informations personnelles"],
  ["biographie", "Ma biographie"],
  ["competences", "Mes compétences"],
  ["collections", "Expériences & formation"],
  ["liens", "Liens et CV"],
  ["preferences", "Préférences"],
];

const DeveloperProfileEditor = () => {
  const [form, setForm] = useState(emptyForm);
  const [baseline, setBaseline] = useState(null);
  const [catalogue, setCatalogue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [skillSearch, setSkillSearch] = useState("");
  const [activeCollection, setActiveCollection] = useState("experiences");
  const startRef = useRef(null);

  useEffect(() => {
    Promise.all([
      developerService.getCompleteProfile(),
      developerService.getCatalogueCompetences(),
    ])
      .then(([profile, skills]) => {
        const next = {
          ...emptyForm,
          nom: profile.nom || "",
          prenom: profile.prenom || "",
          adresse: profile.adresse || "",
          ville: profile.ville || "",
          titreProfessionnel: profile.titreProfessionnel || "",
          disponibilite: profile.disponibilite || "",
          photoUrl: profile.photoUrl || "",
          cvUrl: profile.cvUrl || "",
          biographie: profile.biographie || "",
          langagesPrincipaux: profile.langagesPrincipaux || [],
          competencesSupplementaires: profile.competencesSupplementaires || [],
          experiences: profile.experiences || [],
          formations: profile.formations || [],
          projets: profile.projets || [],
          langues: profile.langues || [],
          certifications: profile.certifications || [],
          liens: profile.liens || emptyForm.liens,
          preferencesEmploi: {
            ...emptyForm.preferencesEmploi,
            ...(profile.preferencesEmploi || {}),
            salaireAttendu: profile.preferencesEmploi?.salaireAttendu ?? "",
          },
        };
        setForm(next);
        setBaseline(clone(next));
        setCatalogue(Array.isArray(skills) ? skills : []);
      })
      .catch((error) =>
        setLoadError(getApiErrorMessage(error, "Impossible de charger le profil.")),
      )
      .finally(() => setLoading(false));
  }, []);

  const dirty = useMemo(
    () => baseline !== null && JSON.stringify(form) !== JSON.stringify(baseline),
    [baseline, form],
  );

  useEffect(() => {
    const onBeforeUnload = (event) => {
      if (!dirty) return;
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  const setField = (name, value) =>
    setForm((current) => ({ ...current, [name]: value }));

  const setNested = (section, name, value) =>
    setForm((current) => ({
      ...current,
      [section]: { ...current[section], [name]: value },
    }));

  const submit = async () => {
    setSaving(true);
    setSaveError("");
    setSaved(false);
    try {
      const payload = {
        nom: form.nom.trim(),
        prenom: form.prenom.trim(),
        adresse: form.adresse.trim(),
        ville: form.ville.trim(),
        titreProfessionnel: form.titreProfessionnel.trim(),
        disponibilite: form.disponibilite,
        photoUrl: form.photoUrl.trim(),
        cvUrl: form.cvUrl.trim(),
        biographie: form.biographie,
        langagesPrincipaux: form.langagesPrincipaux,
        competencesSupplementaires: form.competencesSupplementaires,
        experiences: form.experiences,
        formations: form.formations,
        projets: form.projets,
        langues: form.langues,
        certifications: form.certifications,
        liens: form.liens,
        preferencesEmploi: {
          ...form.preferencesEmploi,
          salaireAttendu:
            form.preferencesEmploi.salaireAttendu === ""
              ? null
              : Number(form.preferencesEmploi.salaireAttendu),
        },
      };
      const updated = await developerService.updateMonProfil(payload);
      const normalized = {
        ...form,
        nom: updated.nom || form.nom,
        prenom: updated.prenom || form.prenom,
        adresse: updated.adresse || form.adresse,
        ville: updated.ville || form.ville,
        biographie: updated.biographie ?? form.biographie,
        titreProfessionnel: updated.titreProfessionnel ?? form.titreProfessionnel,
        disponibilite: updated.disponibilite ?? form.disponibilite,
        photoUrl: updated.photoUrl ?? form.photoUrl,
        cvUrl: updated.cvUrl ?? form.cvUrl,
        experiences: updated.experiences || form.experiences,
        formations: updated.formations || form.formations,
        projets: updated.projets || form.projets,
        langues: updated.langues || form.langues,
        certifications: updated.certifications || form.certifications,
        liens: updated.liens || form.liens,
        preferencesEmploi: updated.preferencesEmploi || form.preferencesEmploi,
      };
      setForm(normalized);
      setBaseline(clone(normalized));
      setSaved(true);
      window.setTimeout(() => setSaved(false), 2200);
    } catch (error) {
      setSaveError(getApiErrorMessage(error, "Impossible d’enregistrer le profil."));
    } finally {
      setSaving(false);
    }
  };

  const cancel = () => baseline && setForm(clone(baseline));

  const selectedSkills = useMemo(
    () => [
      ...form.langagesPrincipaux.map((name) => ({ name, main: true })),
      ...form.competencesSupplementaires.map((name) => ({ name, main: false })),
    ],
    [form.langagesPrincipaux, form.competencesSupplementaires],
  );

  const suggestions = catalogue.filter(
    (skill) =>
      skill.nom.toLowerCase().includes(skillSearch.toLowerCase()) &&
      !selectedSkills.some((selected) => selected.name === skill.nom),
  );

  const addSkill = (skill) => {
    if (skill.type === "LANGAGE") {
      setField("langagesPrincipaux", [...form.langagesPrincipaux, skill.nom]);
    } else {
      setField("competencesSupplementaires", [
        ...form.competencesSupplementaires,
        skill.nom,
      ]);
    }
  };

  const removeSkill = (name) =>
    setForm((current) => ({
      ...current,
      langagesPrincipaux: current.langagesPrincipaux.filter((item) => item !== name),
      competencesSupplementaires: current.competencesSupplementaires.filter(
        (item) => item !== name,
      ),
    }));

  const addCollectionItem = (collection) => {
    const templates = {
      experiences: { poste: "", entreprise: "", debut: "", fin: "", description: "" },
      formations: { diplome: "", etablissement: "", debut: "", fin: "" },
      projets: { nom: "", description: "", lien: "" },
    };
    setField(collection, [...form[collection], templates[collection]]);
  };

  const updateCollectionItem = (collection, index, name, value) =>
    setForm((current) => ({
      ...current,
      [collection]: current[collection].map((item, itemIndex) =>
        itemIndex === index ? { ...item, [name]: value } : item,
      ),
    }));

  const removeCollectionItem = (collection, index) =>
    setField(
      collection,
      form[collection].filter((_, itemIndex) => itemIndex !== index),
    );

  const collectionFields = {
    experiences: [
      ["poste", "Poste"],
      ["entreprise", "Entreprise"],
      ["debut", "Début"],
      ["fin", "Fin"],
      ["description", "Description"],
    ],
    formations: [
      ["diplome", "Diplôme"],
      ["etablissement", "Établissement"],
      ["debut", "Début"],
      ["fin", "Fin"],
    ],
    projets: [
      ["nom", "Nom"],
      ["description", "Description"],
      ["lien", "Lien"],
    ],
  };

  const inputClass =
    "mt-2 w-full rounded-xl border border-white/15 bg-white/[0.06] px-4 py-3 text-base text-white outline-none placeholder:text-slate-500 focus:border-cyan-300 focus:ring-4 focus:ring-cyan-300/15";

  if (loading) {
    return (
      <DeveloperLayout>
        <div className="mx-auto max-w-6xl px-4 py-10 text-slate-400">
          Chargement du profil…
        </div>
      </DeveloperLayout>
    );
  }

  if (loadError) {
    return (
      <DeveloperLayout>
        <div role="alert" className="mx-auto mt-8 max-w-6xl rounded-2xl border border-red-400/30 bg-red-400/10 p-5 text-red-200">
          {loadError}
        </div>
      </DeveloperLayout>
    );
  }

  return (
    <DeveloperLayout>
      <div ref={startRef} className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-8">
          <p className="text-sm font-semibold text-cyan-300">Espace développeur</p>
          <h1 className="mt-1 text-3xl font-black text-white">Modifier mon profil</h1>
        </div>

        <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
          <aside className="h-fit lg:sticky lg:top-20">
            <nav className="rounded-2xl border border-white/10 bg-[#151C32] p-2">
              {navItems.map(([id, label]) => (
                <a
                  key={id}
                  href={`#${id}`}
                  className="flex items-center justify-between rounded-xl px-3 py-3 text-sm font-semibold text-slate-300 hover:bg-white/5 hover:text-white"
                >
                  {label}<ChevronRight size={15} />
                </a>
              ))}
            </nav>
          </aside>

          <div className="grid gap-6">
            {saveError && (
              <p role="alert" className="rounded-xl border border-red-400/30 bg-red-400/10 p-4 text-red-200">{saveError}</p>
            )}

            <section id="personnelles" className="profile-card scroll-mt-24">
              <h2>Informations personnelles</h2>
              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2 flex items-center gap-4">
                  {form.photoUrl ? (
                    <img src={form.photoUrl} alt="" className="size-20 rounded-2xl object-cover" />
                  ) : (
                    <span className="grid size-20 place-items-center rounded-2xl bg-cyan-300/10 text-cyan-200"><UserRound size={36} /></span>
                  )}
                  <label className="flex-1">URL de la photo<input value={form.photoUrl} onChange={(event) => setField("photoUrl", event.target.value)} className={inputClass} placeholder="https://…" /></label>
                </div>
                <label>Prénom<input value={form.prenom} onChange={(event) => setField("prenom", event.target.value)} className={inputClass} /></label>
                <label>Nom<input value={form.nom} onChange={(event) => setField("nom", event.target.value)} className={inputClass} /></label>
                <label>Titre professionnel<input value={form.titreProfessionnel} onChange={(event) => setField("titreProfessionnel", event.target.value)} className={inputClass} /></label>
                <label>Adresse<input value={form.adresse} onChange={(event) => setField("adresse", event.target.value)} className={inputClass} /></label>
                <label>Ville<input value={form.ville} onChange={(event) => setField("ville", event.target.value)} className={inputClass} /></label>
                <label>Disponibilité<select value={form.disponibilite} onChange={(event) => setField("disponibilite", event.target.value)} className={inputClass}><option value="">Non renseignée</option><option>Disponible immédiatement</option><option>Disponible sous préavis</option><option>Non disponible</option></select></label>
                <p className="sm:col-span-2 text-sm text-slate-500">Le téléphone n’est pas encore enregistré dans le modèle actuel.</p>
              </div>
            </section>

            <section id="biographie" className="profile-card scroll-mt-24">
              <h2>Ma biographie</h2>
              <textarea maxLength={600} value={form.biographie} onChange={(event) => setField("biographie", event.target.value)} rows={8} placeholder="Présentez votre parcours, vos expériences et vos objectifs…" className={`${inputClass} resize-y`} />
              <div className="mt-2 flex justify-between text-sm text-slate-400"><span>Aperçu ci-dessous</span><span>{form.biographie.length} / 600</span></div>
              <div className="mt-4 rounded-xl border border-white/10 bg-[#0B1020] p-5 text-base leading-7 text-slate-300 whitespace-pre-wrap">{form.biographie || "Votre aperçu apparaîtra ici."}</div>
            </section>

            <section id="competences" className="profile-card scroll-mt-24">
              <h2>Mes compétences</h2>
              <input value={skillSearch} onChange={(event) => setSkillSearch(event.target.value)} className={inputClass} placeholder="Rechercher une compétence…" />
              {skillSearch && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {suggestions.slice(0, 12).map((skill) => (
                    <button key={skill.id || skill.nom} type="button" onClick={() => addSkill(skill)} className="rounded-full border border-cyan-300/30 px-3 py-2 text-sm text-cyan-200 hover:bg-cyan-300/10">
                      + {skill.nom}
                    </button>
                  ))}
                </div>
              )}
              <div className="mt-5">
                <h3 className="font-bold text-slate-200">Mes compétences sélectionnées</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {selectedSkills.map((skill) => (
                    <span key={skill.name} className="skill-chip">
                      {skill.name}{skill.main ? " · principal" : ""}
                      <button type="button" onClick={() => removeSkill(skill.name)} aria-label={`Retirer ${skill.name}`}><X size={15} /></button>
                    </span>
                  ))}
                  {!selectedSkills.length && <p className="text-sm text-slate-500">Aucune compétence sélectionnée.</p>}
                </div>
              </div>
              <p className="mt-4 text-xs text-slate-500">Les niveaux, compétences personnalisées et catégories supplémentaires nécessitent une extension du modèle backend.</p>
            </section>

            <section id="collections" className="profile-card scroll-mt-24">
              <h2>Expérience, formation et projets</h2>
              <div className="mt-5 flex gap-2 overflow-x-auto">
                {[["experiences", "Expériences"], ["formations", "Formation"], ["projets", "Projets"]].map(([key, label]) => (
                  <button key={key} type="button" onClick={() => setActiveCollection(key)} className={`rounded-xl px-4 py-2 text-sm font-bold ${activeCollection === key ? "bg-cyan-300 text-[#0B1020]" : "bg-white/[0.06] text-slate-300"}`}>{label}</button>
                ))}
              </div>
              <div className="mt-5 grid gap-4">
                {form[activeCollection].map((item, index) => (
                  <div key={index} className="rounded-xl border border-white/10 p-4">
                    <div className="mb-3 flex justify-end"><button type="button" onClick={() => removeCollectionItem(activeCollection, index)} className="text-red-300"><Trash2 size={18} /></button></div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {collectionFields[activeCollection].map(([name, label]) => (
                        <label key={name}>{label}{name === "description" ? <textarea value={item[name] || ""} onChange={(event) => updateCollectionItem(activeCollection, index, name, event.target.value)} className={`${inputClass} resize-y`} /> : <input value={item[name] || ""} onChange={(event) => updateCollectionItem(activeCollection, index, name, event.target.value)} className={inputClass} />}</label>
                      ))}
                    </div>
                  </div>
                ))}
                <button type="button" onClick={() => addCollectionItem(activeCollection)} className="inline-flex items-center justify-center gap-2 rounded-xl border border-dashed border-cyan-300/40 py-3 font-bold text-cyan-200"><Plus size={18} /> Ajouter</button>
              </div>
            </section>

            <section id="liens" className="profile-card scroll-mt-24">
              <h2>Liens et CV</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <label>GitHub<input value={form.liens?.github || ""} onChange={(event) => setNested("liens", "github", event.target.value)} className={inputClass} /></label>
                <label>LinkedIn<input value={form.liens?.linkedin || ""} onChange={(event) => setNested("liens", "linkedin", event.target.value)} className={inputClass} /></label>
                <label className="sm:col-span-2">Portfolio<input value={form.liens?.portfolio || ""} onChange={(event) => setNested("liens", "portfolio", event.target.value)} className={inputClass} /></label>
                <label className="sm:col-span-2">URL du CV PDF<input value={form.cvUrl} onChange={(event) => setField("cvUrl", event.target.value)} className={inputClass} /><span className="mt-2 flex items-center gap-1 text-xs text-slate-500"><ExternalLink size={13} /> Upload réel non inclus dans cette passe.</span></label>
              </div>
            </section>

            <section id="preferences" className="profile-card scroll-mt-24">
              <h2>Préférences</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {[
                  ["roleSouhaite", "Rôle souhaité"],
                  ["typeContrat", "Type de contrat"],
                  ["modeTravail", "Télétravail ou sur site"],
                  ["localisation", "Localisation"],
                ].map(([name, label]) => (
                  <label key={name}>{label}<input value={form.preferencesEmploi[name] || ""} onChange={(event) => setNested("preferencesEmploi", name, event.target.value)} className={inputClass} /></label>
                ))}
                <label>Prétention salariale<input type="number" value={form.preferencesEmploi.salaireAttendu ?? ""} onChange={(event) => setNested("preferencesEmploi", "salaireAttendu", event.target.value)} className={inputClass} /></label>
                <label className="flex items-center gap-3 self-end py-3"><input type="checkbox" checked={Boolean(form.preferencesEmploi.salairePrivé)} onChange={(event) => setNested("preferencesEmploi", "salairePrivé", event.target.checked)} /> Salaire privé</label>
              </div>
            </section>
          </div>
        </div>
      </div>

      {dirty && (
        <div className="fixed bottom-20 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-2xl border border-white/10 bg-[#151C32] p-3 shadow-2xl md:bottom-6">
          <button type="button" onClick={cancel} className="rounded-xl px-4 py-2.5 font-bold text-slate-300">Annuler</button>
          <button type="button" onClick={submit} disabled={saving} className="inline-flex min-w-36 items-center justify-center gap-2 rounded-xl bg-cyan-300 px-4 py-2.5 font-black text-[#0B1020] disabled:opacity-60">
            {saving ? <><span className="profile-spinner" /> Enregistrement…</> : saved ? <><Check size={18} /> Profil mis à jour</> : <><Save size={18} /> Enregistrer</>}
          </button>
        </div>
      )}
    </DeveloperLayout>
  );
};

export default DeveloperProfileEditor;
