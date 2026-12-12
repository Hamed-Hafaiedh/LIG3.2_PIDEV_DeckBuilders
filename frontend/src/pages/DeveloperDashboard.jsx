import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Code2,
  User,
  LogOut,
  Edit3,
  PlusCircle,
  MapPin,
  Briefcase,
  Mail,
  ExternalLink,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import developerService from '../services/developerService';
import '../styles/developerProfile.css';

const DeveloperDashboard = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(currentUser);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await developerService.getMyProfile();
        if (res?.profile) setProfile(res.profile);
      } catch {
        // Fallback sur currentUser si non encore complété
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isCompleted = Boolean(profile?.profileCompleted || profile?.topLanguages?.length > 0);

  return (
    <div className="dev-shell">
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
            {profile?.prenom} {profile?.nom}
          </span>
          <button type="button" className="dev-logout-btn" onClick={handleLogout}>
            <LogOut size={15} />
            Déconnexion
          </button>
        </div>
      </nav>

      <main className="dev-dash-container">
        {/* Bannière d'action */}
        <div className="dev-cta-banner">
          <div>
            <h1 style={{ fontSize: '24px', fontWeight: 800, marginBottom: '6px' }}>
              Bienvenue, {profile?.prenom} !
            </h1>
            <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.82)' }}>
              {isCompleted
                ? 'Votre profil professionnel est actif et visible par les organisations.'
                : 'Complétez votre profil professionnel (bio & Top 5 langages) pour apparaître dans les recherches.'}
            </p>
          </div>
          <button
            type="button"
            className="dev-cta-btn"
            onClick={() => navigate('/developer/profile/create')}
          >
            {isCompleted ? <Edit3 size={16} /> : <PlusCircle size={16} />}
            {isCompleted ? 'Modifier mon profil' : 'Créer mon profil professionnel'}
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '48px', color: 'var(--color-text-light)' }}>
            Chargement de votre profil...
          </div>
        ) : (
          <div className="dev-dash-grid">
            {/* Carte principale : Bio & Compétences */}
            <section className="dev-card" style={{ padding: '28px 32px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <div>
                  <h2 style={{ fontSize: '20px', fontWeight: 800, color: 'var(--color-primary)' }}>
                    {profile?.titre || 'Titre professionnel non défini'}
                  </h2>
                  <p style={{ fontSize: '13px', color: 'var(--color-text-light)', marginTop: '4px' }}>
                    <Mail size={13} style={{ verticalAlign: '-2px', marginRight: '5px' }} />
                    {profile?.email}
                    {profile?.ville && (
                      <>
                        {' · '}
                        <MapPin size={13} style={{ verticalAlign: '-2px', marginRight: '3px' }} />
                        {profile.ville}
                      </>
                    )}
                  </p>
                </div>
                {isCompleted && (
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      background: '#f0fff4',
                      color: 'var(--color-success)',
                      border: '1px solid #9ae6b4',
                      padding: '5px 12px',
                      borderRadius: '999px',
                      fontSize: '12px',
                      fontWeight: 700,
                    }}
                  >
                    <CheckCircle2 size={14} /> Profil complet
                  </span>
                )}
              </div>

              <div className="dev-preview-bio" style={{ marginBottom: '22px' }}>
                {profile?.bio ||
                  'Aucune bio renseignée pour le moment. Cliquez sur « Créer mon profil professionnel » pour vous présenter.'}
              </div>

              <div style={{ marginBottom: '20px' }}>
                <div className="dev-preview-label">Top 5 Langages principaux</div>
                <div className="dev-preview-tags">
                  {profile?.topLanguages?.length > 0 ? (
                    profile.topLanguages.map((lang) => (
                      <span key={lang._id || lang} className="dev-tag-primary">
                        {lang.name || lang}
                      </span>
                    ))
                  ) : (
                    <span style={{ fontSize: '13px', color: 'var(--color-text-light)' }}>
                      Aucun langage renseigné
                    </span>
                  )}
                </div>
              </div>

              <div>
                <div className="dev-preview-label">Frameworks, Librairies &amp; Outils</div>
                <div className="dev-preview-tags">
                  {profile?.additionalSkills?.length > 0 ? (
                    profile.additionalSkills.map((skill) => (
                      <span key={skill._id || skill} className="dev-tag-secondary">
                        {skill.name || skill}
                      </span>
                    ))
                  ) : (
                    <span style={{ fontSize: '13px', color: 'var(--color-text-light)' }}>
                      Aucune compétence supplémentaire renseignée
                    </span>
                  )}
                </div>
              </div>
            </section>

            {/* Carte latérale : Liens & Informations compte */}
            <aside className="dev-card" style={{ padding: '26px' }}>
              <h3
                style={{
                  fontSize: '16px',
                  fontWeight: 800,
                  color: 'var(--color-primary)',
                  marginBottom: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <Briefcase size={17} color="#00b8db" />
                Liens &amp; Coordonnées
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '14px' }}>
                <div>
                  <span style={{ fontSize: '12px', color: 'var(--color-text-light)', display: 'block' }}>
                    Nom complet
                  </span>
                  <strong>
                    {profile?.prenom} {profile?.nom}
                  </strong>
                </div>

                {profile?.githubUrl && (
                  <a
                    href={profile.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}
                  >
                    GitHub <ExternalLink size={14} />
                  </a>
                )}

                {profile?.linkedinUrl && (
                  <a
                    href={profile.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}
                  >
                    LinkedIn <ExternalLink size={14} />
                  </a>
                )}

                {profile?.portfolioUrl && (
                  <a
                    href={profile.portfolioUrl}
                    target="_blank"
                    rel="noreferrer"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}
                  >
                    Portfolio <ExternalLink size={14} />
                  </a>
                )}

                {!profile?.githubUrl && !profile?.linkedinUrl && !profile?.portfolioUrl && (
                  <p style={{ fontSize: '13px', color: 'var(--color-text-light)' }}>
                    Aucun lien externe ajouté (GitHub, LinkedIn ou Portfolio).
                  </p>
                )}
              </div>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
};

export default DeveloperDashboard;