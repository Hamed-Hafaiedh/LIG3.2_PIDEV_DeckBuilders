import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Code2,
  User,
  LogOut,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Layers,
  Link as LinkIcon,
  Search,
  MapPin,
  Briefcase,
  Globe,
  X,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import developerService from '../services/developerService';
import { getApiErrorMessage } from '../api/apiConfig';
import '../styles/developerProfile.css';

const CATEGORY_LABELS = {
  all: 'Tout',
  framework: 'Frameworks',
  library: 'Librairies',
  database: 'Bases de données',
  tool: 'Outils',
  other: 'Autres',
};

const DeveloperProfileCreate = () => {
  const { currentUser, logout, updateUser } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [catalog, setCatalog] = useState([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Filtres de recherche
  const [langSearch, setLangSearch] = useState('');
  const [skillSearch, setSkillSearch] = useState('');
  const [skillCategory, setSkillCategory] = useState('all');

  const [formData, setFormData] = useState({
    titre: '',
    bio: '',
    topLanguages: [],
    additionalSkills: [],
    githubUrl: '',
    linkedinUrl: '',
    portfolioUrl: '',
    ville: currentUser?.ville || '',
  });

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const [skillsRes, profileRes] = await Promise.all([
          developerService.getSkillsCatalog(),
          developerService.getMyProfile().catch(() => null),
        ]);

        setCatalog(skillsRes.skills || []);

        if (profileRes?.profile) {
          const p = profileRes.profile;
          setFormData({
            titre: p.titre || '',
            bio: p.bio || '',
            topLanguages: (p.topLanguages || []).map((s) => s._id || s),
            additionalSkills: (p.additionalSkills || []).map((s) => s._id || s),
            githubUrl: p.githubUrl || '',
            linkedinUrl: p.linkedinUrl || '',
            portfolioUrl: p.portfolioUrl || '',
            ville: p.ville || currentUser?.ville || '',
          });
        }
      } catch (err) {
        setError(getApiErrorMessage(err, 'Impossible de charger le référentiel des compétences.'));
      } finally {
        setLoadingCatalog(false);
      }
    };

    loadInitialData();
  }, [currentUser?.ville]);

  const languageSkills = useMemo(
    () =>
      catalog.filter(
        (s) =>
          s.category === 'language' &&
          s.name.toLowerCase().includes(langSearch.trim().toLowerCase())
      ),
    [catalog, langSearch]
  );

  const secondarySkills = useMemo(
    () =>
      catalog.filter((s) => {
        if (s.category === 'language') return false;
        const matchesCat = skillCategory === 'all' || s.category === skillCategory;
        const matchesQuery = s.name.toLowerCase().includes(skillSearch.trim().toLowerCase());
        return matchesCat && matchesQuery;
      }),
    [catalog, skillCategory, skillSearch]
  );

  const toggleTopLanguage = (skillId) => {
    setError('');
    setFormData((prev) => {
      const exists = prev.topLanguages.includes(skillId);
      if (exists) {
        return { ...prev, topLanguages: prev.topLanguages.filter((id) => id !== skillId) };
      }
      if (prev.topLanguages.length >= 5) {
        setError('Vous avez atteint la limite maximale de 5 langages principaux.');
        return prev;
      }
      return {
        ...prev,
        topLanguages: [...prev.topLanguages, skillId],
        additionalSkills: prev.additionalSkills.filter((id) => id !== skillId),
      };
    });
  };

  const toggleAdditionalSkill = (skillId) => {
    setError('');
    setFormData((prev) => {
      if (prev.topLanguages.includes(skillId)) {
        setError('Cette compétence fait déjà partie de vos langages principaux.');
        return prev;
      }
      const exists = prev.additionalSkills.includes(skillId);
      if (exists) {
        return { ...prev, additionalSkills: prev.additionalSkills.filter((id) => id !== skillId) };
      }
      return { ...prev, additionalSkills: [...prev.additionalSkills, skillId] };
    });
  };

  const handleNextStep = () => {
    setError('');
    if (!formData.titre.trim()) {
      setError('Veuillez renseigner votre titre professionnel.');
      return;
    }
    if (formData.bio.trim().length < 20) {
      setError('Votre bio professionnelle doit contenir au moins 20 caractères.');
      return;
    }
    if (formData.topLanguages.length === 0) {
      setError('Sélectionnez au moins 1 langage principal (jusqu’à 5).');
      return;
    }
    setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);

    try {
      const res = await developerService.saveProfile(formData);
      if (updateUser && res.profile) {
        updateUser(res.profile);
      } else if (res.profile) {
        localStorage.setItem('user', JSON.stringify(res.profile));
      }
      setSuccess('Votre profil professionnel a été enregistré avec succès !');
      setTimeout(() => navigate('/dashboard/developer'), 1100);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Erreur lors de la sauvegarde du profil.'));
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const selectedLangObjects = formData.topLanguages
    .map((id) => catalog.find((s) => s._id === id))
    .filter(Boolean);

  const selectedAddObjects = formData.additionalSkills
    .map((id) => catalog.find((s) => s._id === id))
    .filter(Boolean);

  const initials = `${currentUser?.prenom?.[0] || 'D'}${currentUser?.nom?.[0] || 'V'}`.toUpperCase();

  return (
    <div className="dev-shell">
      {/* ── Navbar ──────────────────────────────────────────── */}
      <nav className="dev-navbar">
        <button type="button" className="dev-brand" onClick={() => navigate('/dashboard/developer')}>
          <span className="dev-brand-badge">
            <Code2 size={20} />
          </span>
          <span>
            Dev<span>OnDeck</span>
          </span>
        </button>

        <div className="dev-nav-actions">
          <span className="dev-user-pill">
            <User size={15} />
            {currentUser?.prenom} {currentUser?.nom}
          </span>
          <button type="button" className="dev-logout-btn" onClick={handleLogout}>
            <LogOut size={15} />
            Déconnexion
          </button>
        </div>
      </nav>

      {/* ── Workspace (Form Wizard + Live Card Preview) ─────── */}
      <main className="dev-workspace">
        {/* Colonne Gauche : Formulaire Multi-Étapes */}
        <section className="dev-card">
          <div className="dev-wizard-hero">
            <div className="dev-wizard-top">
              <div>
                <h1 className="dev-wizard-title">Profil Professionnel Développeur</h1>
                <p className="dev-wizard-sub">
                  Mettez en valeur vos compétences clés pour maximiser votre score de matching auprès des recruteurs.
                </p>
              </div>
              <span className="dev-step-pill">Étape {step} sur 2</span>
            </div>

            <div className="dev-stepper">
              <button
                type="button"
                className={`dev-step-tab ${step === 1 ? 'active' : ''}`}
                onClick={() => setStep(1)}
              >
                <span className="dev-step-num">1</span>
                <span>Identité, Bio &amp; Top 5 Langages</span>
              </button>
              <button
                type="button"
                className={`dev-step-tab ${step === 2 ? 'active' : ''}`}
                onClick={handleNextStep}
              >
                <span className="dev-step-num">2</span>
                <span>Frameworks, Outils &amp; Liens</span>
              </button>
            </div>

            <div className="dev-progress-track">
              <div className="dev-progress-fill" style={{ width: step === 1 ? '50%' : '100%' }} />
            </div>
          </div>

          <form className="dev-form-body" onSubmit={handleSubmit}>
            {error && (
              <div className="alert alert-error" role="alert">
                <AlertCircle size={18} style={{ flexShrink: 0 }} />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="alert alert-success" role="status">
                <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
                <span>{success}</span>
              </div>
            )}

            {loadingCatalog ? (
              <div style={{ textAlign: 'center', padding: '48px 0', color: 'var(--color-text-light)' }}>
                Chargement du référentiel des compétences...
              </div>
            ) : step === 1 ? (
              <>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="dev-titre">
                      Titre professionnel *
                    </label>
                    <input
                      id="dev-titre"
                      type="text"
                      className="form-input no-icon"
                      placeholder="Ex: Développeur Full-Stack MERN"
                      value={formData.titre}
                      onChange={(e) => setFormData({ ...formData, titre: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="dev-ville">
                      Ville / Localisation
                    </label>
                    <input
                      id="dev-ville"
                      type="text"
                      className="form-input no-icon"
                      placeholder="Ex: Tunis, Bizerte, Sousse..."
                      value={formData.ville}
                      onChange={(e) => setFormData({ ...formData, ville: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <div className="dev-section-head">
                    <label className="form-label" htmlFor="dev-bio" style={{ marginBottom: 0 }}>
                      Bio / Présentation professionnelle *
                    </label>
                    <span style={{ fontSize: '12px', color: 'var(--color-text-light)' }}>
                      {formData.bio.length} / 1000 caractères (min. 20)
                    </span>
                  </div>
                  <textarea
                    id="dev-bio"
                    rows={4}
                    className="form-input no-icon"
                    style={{ resize: 'vertical', fontFamily: 'inherit', lineHeight: 1.5 }}
                    placeholder="Décrivez votre expérience, vos projets marquants et les technologies dans lesquelles vous excellez..."
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  />
                </div>

                {/* Top 5 Langages */}
                <div className="form-group">
                  <div className="dev-section-head">
                    <label
                      className="form-label"
                      style={{ marginBottom: 0, display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                    >
                      <Sparkles size={16} color="#00b8db" />
                      Top 5 langages principaux *
                    </label>
                    <span
                      className={`dev-counter-badge ${
                        formData.topLanguages.length === 5 ? 'full' : ''
                      }`}
                    >
                      {formData.topLanguages.length} / 5 sélectionnés
                    </span>
                  </div>

                  {/* Zone des badges sélectionnés */}
                  <div className="dev-selected-tray">
                    {selectedLangObjects.length === 0 ? (
                      <span style={{ fontSize: '13px', color: 'var(--color-text-light)' }}>
                        Sélectionnez jusqu’à 5 langages par ordre de maîtrise ci-dessous...
                      </span>
                    ) : (
                      selectedLangObjects.map((skill, idx) => (
                        <button
                          type="button"
                          key={skill._id}
                          className="dev-chip-selected"
                          onClick={() => toggleTopLanguage(skill._id)}
                          title="Cliquer pour retirer"
                        >
                          <span className="dev-chip-rank">#{idx + 1}</span>
                          <span>{skill.name}</span>
                          <X size={13} />
                        </button>
                      ))
                    )}
                  </div>

                  {/* Barre de recherche langage */}
                  <div className="dev-filter-bar">
                    <div className="dev-search-box">
                      <Search size={15} />
                      <input
                        type="text"
                        className="dev-search-input"
                        placeholder="Filtrer les langages (JavaScript, Python, Java, C#...)"
                        value={langSearch}
                        onChange={(e) => setLangSearch(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="dev-skill-grid">
                    {languageSkills.map((skill) => {
                      const isSelected = formData.topLanguages.includes(skill._id);
                      return (
                        <button
                          type="button"
                          key={skill._id}
                          className={`dev-skill-tile ${isSelected ? 'selected' : ''}`}
                          onClick={() => toggleTopLanguage(skill._id)}
                        >
                          <span className="dev-skill-name">{skill.name}</span>
                          <span className="dev-skill-cat">
                            {isSelected ? '✓ Sélectionné' : 'Langage'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button type="button" className="btn-primary" onClick={handleNextStep}>
                  Continuer vers les frameworks &amp; liens
                  <ArrowRight size={17} />
                </button>
              </>
            ) : (
              <>
                {/* Étape 2 : Compétences supplémentaires */}
                <div className="form-group">
                  <div className="dev-section-head">
                    <label
                      className="form-label"
                      style={{ marginBottom: 0, display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                    >
                      <Layers size={16} color="#00b8db" />
                      Frameworks, Librairies &amp; Outils complémentaires
                    </label>
                    <span className="dev-counter-badge">
                      {selectedAddObjects.length} / 15 sélectionnée(s)
                    </span>
                  </div>

                  <div className="dev-filter-bar">
                    <div className="dev-search-box">
                      <Search size={15} />
                      <input
                        type="text"
                        className="dev-search-input"
                        placeholder="Rechercher React, Node.js, MongoDB, Docker..."
                        value={skillSearch}
                        onChange={(e) => setSkillSearch(e.target.value)}
                      />
                    </div>
                    <div className="dev-cat-pills">
                      {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                        <button
                          type="button"
                          key={key}
                          className={`dev-cat-pill ${skillCategory === key ? 'active' : ''}`}
                          onClick={() => setSkillCategory(key)}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="dev-skill-grid">
                    {secondarySkills.map((skill) => {
                      const isSelected = formData.additionalSkills.includes(skill._id);
                      return (
                        <button
                          type="button"
                          key={skill._id}
                          className={`dev-skill-tile ${isSelected ? 'selected' : ''}`}
                          onClick={() => toggleAdditionalSkill(skill._id)}
                        >
                          <span className="dev-skill-name">{skill.name}</span>
                          <span className="dev-skill-cat">{skill.category}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Liens professionnels */}
                <div className="form-row" style={{ marginTop: '20px' }}>
                  <div className="form-group">
                    <label
                      className="form-label"
                      htmlFor="dev-github"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                    >
                      <LinkIcon size={14} /> GitHub (optionnel)
                    </label>
                    <input
                      id="dev-github"
                      type="url"
                      className="form-input no-icon"
                      placeholder="https://github.com/username"
                      value={formData.githubUrl}
                      onChange={(e) => setFormData({ ...formData, githubUrl: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label
                      className="form-label"
                      htmlFor="dev-linkedin"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                    >
                      <LinkIcon size={14} /> LinkedIn (optionnel)
                    </label>
                    <input
                      id="dev-linkedin"
                      type="url"
                      className="form-input no-icon"
                      placeholder="https://linkedin.com/in/username"
                      value={formData.linkedinUrl}
                      onChange={(e) => setFormData({ ...formData, linkedinUrl: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label
                    className="form-label"
                    htmlFor="dev-portfolio"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                  >
                    <Globe size={14} /> Portfolio / Site web (optionnel)
                  </label>
                  <input
                    id="dev-portfolio"
                    type="url"
                    className="form-input no-icon"
                    placeholder="https://mon-portfolio.dev"
                    value={formData.portfolioUrl}
                    onChange={(e) => setFormData({ ...formData, portfolioUrl: e.target.value })}
                  />
                </div>

                <div className="dev-actions-row">
                  <button
                    type="button"
                    className="btn-back"
                    style={{
                      marginTop: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                    }}
                    onClick={() => setStep(1)}
                  >
                    <ArrowLeft size={16} /> Retour
                  </button>
                  <button type="submit" className="btn-primary" style={{ marginTop: 0 }} disabled={saving}>
                    {saving ? (
                      <>
                        <div className="spinner" /> Enregistrement...
                      </>
                    ) : (
                      'Enregistrer mon profil développeur'
                    )}
                  </button>
                </div>
              </>
            )}
          </form>
        </section>

        {/* Colonne Droite : Aperçu en temps réel de la carte candidat */}
        <aside className="dev-card dev-preview-card">
          <div className="dev-preview-banner" />
          <div className="dev-preview-body">
            <div className="dev-preview-avatar">{initials}</div>
            <h2 className="dev-preview-name">
              {currentUser?.prenom} {currentUser?.nom}
            </h2>
            <p className="dev-preview-role">
              <Briefcase size={13} style={{ verticalAlign: '-2px', marginRight: '5px' }} />
              {formData.titre.trim() || 'Votre titre professionnel apparaîtra ici'}
            </p>
            {formData.ville && (
              <span className="dev-preview-loc">
                <MapPin size={13} /> {formData.ville}
              </span>
            )}

            <div className="dev-preview-bio">
              {formData.bio.trim() ||
                'Aperçu en direct : rédigez votre bio pour présenter votre profil aux organisations.'}
            </div>

            <div className="dev-preview-group">
              <div className="dev-preview-label">Top 5 Langages ({selectedLangObjects.length}/5)</div>
              <div className="dev-preview-tags">
                {selectedLangObjects.length === 0 ? (
                  <span style={{ fontSize: '12px', color: 'var(--color-text-light)' }}>
                    Aucun langage sélectionné
                  </span>
                ) : (
                  selectedLangObjects.map((s) => (
                    <span key={s._id} className="dev-tag-primary">
                      {s.name}
                    </span>
                  ))
                )}
              </div>
            </div>

            <div className="dev-preview-group">
              <div className="dev-preview-label">
                Compétences supplémentaires ({selectedAddObjects.length})
              </div>
              <div className="dev-preview-tags">
                {selectedAddObjects.length === 0 ? (
                  <span style={{ fontSize: '12px', color: 'var(--color-text-light)' }}>
                    Frameworks &amp; outils à l’étape 2
                  </span>
                ) : (
                  selectedAddObjects.map((s) => (
                    <span key={s._id} className="dev-tag-secondary">
                      {s.name}
                    </span>
                  ))
                )}
              </div>
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
};

export default DeveloperProfileCreate;