// src/pages/AdminDashboard.jsx
// ─────────────────────────────────────────────────────────────
// Tableau de bord Administrateur :
//   - US-W41 : Consultation des utilisateurs (développeurs & organisations)
//   - US-W47 : Gestion du référentiel des compétences (CRUD)
// ─────────────────────────────────────────────────────────────
import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Code2,
  ShieldCheck,
  LogOut,
  Users,
  Layers,
  Search,
  Plus,
  Pencil,
  Trash2,
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import adminService from '../services/adminService';
import { getApiErrorMessage } from '../api/apiConfig';

const CATEGORY_LABELS = {
  language: 'Langage',
  framework: 'Framework',
  library: 'Bibliothèque',
  database: 'Base de données',
  tool: 'Outil',
  other: 'Autre',
};

const EMPTY_SKILL_FORM = {
  name: '',
  category: 'language',
  description: '',
  isActive: true,
};

const cardStyle = {
  background: 'var(--color-white)',
  borderRadius: '12px',
  boxShadow: '0 2px 12px rgba(0, 0, 0, 0.06)',
  padding: '20px',
  border: '1px solid var(--color-border)',
};

const AdminDashboard = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('users');

  // ── US-W41 : État utilisateurs ───────────────────────────────
  const [users, setUsers] = useState([]);
  const [userCounts, setUserCounts] = useState({ total: 0, developers: 0, organizations: 0 });
  const [userPagination, setUserPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [userRoleFilter, setUserRoleFilter] = useState('all');
  const [userSearch, setUserSearch] = useState('');
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersError, setUsersError] = useState('');

  // ── US-W47 : État référentiel compétences ────────────────────
  const [skills, setSkills] = useState([]);
  const [skillPagination, setSkillPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [skillCategoryFilter, setSkillCategoryFilter] = useState('all');
  const [skillSearch, setSkillSearch] = useState('');
  const [skillsLoading, setSkillsLoading] = useState(false);
  const [skillsError, setSkillsError] = useState('');
  const [skillsSuccess, setSkillsSuccess] = useState('');
  const [skillForm, setSkillForm] = useState(EMPTY_SKILL_FORM);
  const [editingSkillId, setEditingSkillId] = useState(null);
  const [skillSaving, setSkillSaving] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // ── Chargement US-W41 ────────────────────────────────────────
  const fetchUsers = useCallback(async (page = 1) => {
    setUsersLoading(true);
    setUsersError('');
    try {
      const data = await adminService.getUsers({
        role: userRoleFilter,
        search: userSearch.trim() || undefined,
        page,
        limit: 8,
      });
      setUsers(data.users || []);
      setUserPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
      setUserCounts(data.counts || { total: 0, developers: 0, organizations: 0 });
    } catch (err) {
      setUsersError(getApiErrorMessage(err, 'Impossible de charger les utilisateurs.'));
    } finally {
      setUsersLoading(false);
    }
  }, [userRoleFilter, userSearch]);

  // ── Chargement US-W47 ────────────────────────────────────────
  const fetchSkills = useCallback(async (page = 1) => {
    setSkillsLoading(true);
    setSkillsError('');
    try {
      const data = await adminService.getSkills({
        category: skillCategoryFilter !== 'all' ? skillCategoryFilter : undefined,
        search: skillSearch.trim() || undefined,
        page,
        limit: 12,
      });
      setSkills(data.skills || []);
      setSkillPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setSkillsError(getApiErrorMessage(err, 'Impossible de charger le référentiel des compétences.'));
    } finally {
      setSkillsLoading(false);
    }
  }, [skillCategoryFilter, skillSearch]);

  useEffect(() => {
    let cancelled = false;

    if (activeTab === 'users') {
      adminService
        .getUsers({
          role: userRoleFilter,
          search: userSearch.trim() || undefined,
          page: 1,
          limit: 8,
        })
        .then((data) => {
          if (cancelled) return;
          setUsers(data.users || []);
          setUserPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
          setUserCounts(data.counts || { total: 0, developers: 0, organizations: 0 });
          setUsersError('');
        })
        .catch((err) => {
          if (!cancelled) {
            setUsersError(getApiErrorMessage(err, 'Impossible de charger les utilisateurs.'));
          }
        });
    } else {
      adminService
        .getSkills({
          category: skillCategoryFilter !== 'all' ? skillCategoryFilter : undefined,
          search: skillSearch.trim() || undefined,
          page: 1,
          limit: 12,
        })
        .then((data) => {
          if (cancelled) return;
          setSkills(data.skills || []);
          setSkillPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
          setSkillsError('');
        })
        .catch((err) => {
          if (!cancelled) {
            setSkillsError(getApiErrorMessage(err, 'Impossible de charger le référentiel des compétences.'));
          }
        });
    }

    return () => {
      cancelled = true;
    };
  }, [activeTab, userRoleFilter, userSearch, skillCategoryFilter, skillSearch]);

  const handleSkillSubmit = async (e) => {
    e.preventDefault();
    setSkillsError('');
    setSkillsSuccess('');

    if (!skillForm.name.trim()) {
      setSkillsError('Le nom de la compétence est requis.');
      return;
    }

    setSkillSaving(true);
    try {
      if (editingSkillId) {
        await adminService.updateSkill(editingSkillId, skillForm);
        setSkillsSuccess('Compétence mise à jour avec succès.');
      } else {
        await adminService.createSkill(skillForm);
        setSkillsSuccess('Compétence ajoutée au référentiel.');
      }
      setSkillForm(EMPTY_SKILL_FORM);
      setEditingSkillId(null);
      await fetchSkills(skillPagination.page);
    } catch (err) {
      setSkillsError(getApiErrorMessage(err, 'Erreur lors de la sauvegarde de la compétence.'));
    } finally {
      setSkillSaving(false);
    }
  };

  const handleEditSkill = (skill) => {
    setSkillsError('');
    setSkillsSuccess('');
    setEditingSkillId(skill._id);
    setSkillForm({
      name: skill.name,
      category: skill.category,
      description: skill.description || '',
      isActive: skill.isActive !== false,
    });
  };

  const handleCancelEdit = () => {
    setEditingSkillId(null);
    setSkillForm(EMPTY_SKILL_FORM);
  };

  const handleDeleteSkill = async (skill) => {
    if (!window.confirm(`Supprimer "${skill.name}" du référentiel ?`)) return;
    setSkillsError('');
    setSkillsSuccess('');
    try {
      await adminService.deleteSkill(skill._id);
      setSkillsSuccess(`"${skill.name}" a été supprimée.`);
      await fetchSkills(skillPagination.page);
    } catch (err) {
      setSkillsError(getApiErrorMessage(err, 'Erreur lors de la suppression.'));
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg)', fontFamily: 'var(--font-family)' }}>
      {/* Barre de navigation */}
      <nav style={{
        background: 'var(--color-primary)',
        color: 'white',
        padding: '16px 32px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '12px',
      }}>
        <span style={{ fontWeight: 800, fontSize: '20px', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
          <Code2 size={22} color="#00d4ff" aria-hidden="true" />
          <span>Dev<span style={{ color: '#00d4ff' }}>OnDeck</span> <small style={{ fontSize: '12px', fontWeight: 500, opacity: 0.75 }}>Admin</small></span>
        </span>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <span style={{ fontSize: '14px', opacity: 0.9, display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <ShieldCheck size={16} color="#00d4ff" aria-hidden="true" />
            {currentUser?.nom || currentUser?.email}
          </span>
          <button
            onClick={handleLogout}
            style={{
              background: 'rgba(255,255,255,0.12)',
              border: '1px solid rgba(255,255,255,0.28)',
              color: 'white',
              padding: '8px 14px',
              borderRadius: '8px',
              fontSize: '13px',
              fontWeight: 600,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <LogOut size={15} aria-hidden="true" />
            Déconnexion
          </button>
        </div>
      </nav>

      {/* Contenu principal */}
      <main style={{ maxWidth: '1120px', margin: '0 auto', padding: '32px 20px' }}>
        {/* Onglets */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => setActiveTab('users')}
            style={{
              padding: '10px 18px',
              borderRadius: '10px',
              border: '1px solid var(--color-border)',
              background: activeTab === 'users' ? 'var(--color-primary)' : 'var(--color-white)',
              color: activeTab === 'users' ? 'white' : 'var(--color-text)',
              fontWeight: 600,
              fontSize: '14px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <Users size={16} aria-hidden="true" />
            Utilisateurs
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('skills')}
            style={{
              padding: '10px 18px',
              borderRadius: '10px',
              border: '1px solid var(--color-border)',
              background: activeTab === 'skills' ? 'var(--color-primary)' : 'var(--color-white)',
              color: activeTab === 'skills' ? 'white' : 'var(--color-text)',
              fontWeight: 600,
              fontSize: '14px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <Layers size={16} aria-hidden="true" />
            Référentiel des compétences
          </button>
        </div>

        {/* ── ONGLET UTILISATEURS (US-W41) ─────────────────────── */}
        {activeTab === 'users' && (
          <section>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '20px' }}>
              <div style={cardStyle}>
                <div style={{ fontSize: '13px', color: 'var(--color-text-light)' }}>Total utilisateurs</div>
                <div style={{ fontSize: '26px', fontWeight: 800, color: 'var(--color-primary)' }}>{userCounts.total}</div>
              </div>
              <div style={cardStyle}>
                <div style={{ fontSize: '13px', color: 'var(--color-text-light)' }}>Développeurs</div>
                <div style={{ fontSize: '26px', fontWeight: 800, color: 'var(--color-primary)' }}>{userCounts.developers}</div>
              </div>
              <div style={cardStyle}>
                <div style={{ fontSize: '13px', color: 'var(--color-text-light)' }}>Organisations</div>
                <div style={{ fontSize: '26px', fontWeight: 800, color: 'var(--color-primary)' }}>{userCounts.organizations}</div>
              </div>
            </div>

            <div style={cardStyle}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '18px' }}>
                <h2 style={{ fontSize: '18px', color: 'var(--color-primary)' }}>Liste des développeurs et organisations</h2>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  <div style={{ position: 'relative' }}>
                    <Search size={15} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-light)' }} />
                    <input
                      type="text"
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      placeholder="Rechercher nom, email, ville…"
                      style={{ padding: '8px 12px 8px 32px', borderRadius: '8px', border: '1px solid var(--color-border)', fontSize: '14px' }}
                    />
                  </div>
                  <select
                    value={userRoleFilter}
                    onChange={(e) => setUserRoleFilter(e.target.value)}
                    style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--color-border)', fontSize: '14px', background: 'white' }}
                  >
                    <option value="all">Tous les rôles</option>
                    <option value="developer">Développeurs</option>
                    <option value="organization">Organisations</option>
                  </select>
                </div>
              </div>

              {usersError && (
                <div className="alert alert-error" role="alert">
                  <AlertCircle size={18} aria-hidden="true" />
                  <span>{usersError}</span>
                </div>
              )}

              {usersLoading ? (
                <p style={{ color: 'var(--color-text-light)', padding: '20px 0' }}>Chargement des utilisateurs…</p>
              ) : users.length === 0 ? (
                <p style={{ color: 'var(--color-text-light)', padding: '20px 0' }}>Aucun utilisateur trouvé.</p>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                    <thead>
                      <tr style={{ borderBottom: '2px solid var(--color-border)', textAlign: 'left', color: 'var(--color-text-light)' }}>
                        <th style={{ padding: '10px 8px' }}>Nom / Organisation</th>
                        <th style={{ padding: '10px 8px' }}>Rôle</th>
                        <th style={{ padding: '10px 8px' }}>E-mail</th>
                        <th style={{ padding: '10px 8px' }}>Ville</th>
                        <th style={{ padding: '10px 8px' }}>Inscrit le</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((u) => (
                        <tr key={u._id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                          <td style={{ padding: '12px 8px', fontWeight: 600 }}>
                            {u.role === 'developer' ? `${u.prenom || ''} ${u.nom}`.trim() : u.nom}
                            {u.role === 'organization' && u.contact && (
                              <div style={{ fontSize: '12px', color: 'var(--color-text-light)', fontWeight: 400 }}>
                                Contact : {u.contact}
                              </div>
                            )}
                          </td>
                          <td style={{ padding: '12px 8px' }}>
                            <span style={{
                              padding: '3px 10px',
                              borderRadius: '999px',
                              fontSize: '12px',
                              fontWeight: 600,
                              background: u.role === 'developer' ? '#e6fffa' : '#ebf8ff',
                              color: u.role === 'developer' ? '#234e52' : '#2a4365',
                            }}>
                              {u.role === 'developer' ? 'Développeur' : 'Organisation'}
                            </span>
                          </td>
                          <td style={{ padding: '12px 8px' }}>{u.email}</td>
                          <td style={{ padding: '12px 8px' }}>{u.ville || '—'}</td>
                          <td style={{ padding: '12px 8px', color: 'var(--color-text-light)' }}>
                            {u.createdAt ? new Date(u.createdAt).toLocaleDateString('fr-FR') : '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Pagination */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px', fontSize: '13px', color: 'var(--color-text-light)' }}>
                <span>
                  Page {userPagination.page} sur {userPagination.totalPages} ({userPagination.total} résultat{userPagination.total > 1 ? 's' : ''})
                </span>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    disabled={userPagination.page <= 1 || usersLoading}
                    onClick={() => fetchUsers(userPagination.page - 1)}
                    style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid var(--color-border)', background: 'white', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                  >
                    <ChevronLeft size={14} /> Précédent
                  </button>
                  <button
                    type="button"
                    disabled={userPagination.page >= userPagination.totalPages || usersLoading}
                    onClick={() => fetchUsers(userPagination.page + 1)}
                    style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid var(--color-border)', background: 'white', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                  >
                    Suivant <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ── ONGLET COMPÉTENCES (US-W47) ──────────────────────── */}
        {activeTab === 'skills' && (
          <section style={{ display: 'grid', gridTemplateColumns: 'minmax(280px, 340px) 1fr', gap: '20px', alignItems: 'start' }}>
            {/* Formulaire Ajout / Modification */}
            <div style={cardStyle}>
              <h2 style={{ fontSize: '17px', color: 'var(--color-primary)', marginBottom: '14px' }}>
                {editingSkillId ? 'Modifier la compétence' : 'Ajouter une compétence'}
              </h2>

              {skillsError && (
                <div className="alert alert-error" role="alert">
                  <AlertCircle size={18} aria-hidden="true" />
                  <span>{skillsError}</span>
                </div>
              )}

              {skillsSuccess && (
                <div className="alert alert-success" role="status">
                  <CheckCircle2 size={18} aria-hidden="true" />
                  <span>{skillsSuccess}</span>
                </div>
              )}

              <form onSubmit={handleSkillSubmit}>
                <div className="form-group">
                  <label className="form-label" htmlFor="skill-name">Nom *</label>
                  <input
                    id="skill-name"
                    type="text"
                    value={skillForm.name}
                    onChange={(e) => setSkillForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="Ex: React, Python, Docker…"
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--color-border)', fontSize: '14px' }}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="skill-category">Catégorie *</label>
                  <select
                    id="skill-category"
                    value={skillForm.category}
                    onChange={(e) => setSkillForm((p) => ({ ...p, category: e.target.value }))}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--color-border)', fontSize: '14px', background: 'white' }}
                  >
                    {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="skill-desc">Description</label>
                  <textarea
                    id="skill-desc"
                    rows={3}
                    value={skillForm.description}
                    onChange={(e) => setSkillForm((p) => ({ ...p, description: e.target.value }))}
                    placeholder="Brève description (optionnel)"
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--color-border)', fontSize: '14px', resize: 'vertical' }}
                  />
                </div>

                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', marginBottom: '16px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={skillForm.isActive}
                    onChange={(e) => setSkillForm((p) => ({ ...p, isActive: e.target.checked }))}
                  />
                  Compétence active (visible aux développeurs)
                </label>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <button type="submit" className="btn-primary" disabled={skillSaving} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                    {editingSkillId ? <Pencil size={15} /> : <Plus size={15} />}
                    {skillSaving ? 'Enregistrement…' : editingSkillId ? 'Mettre à jour' : 'Ajouter'}
                  </button>
                  {editingSkillId && (
                    <button
                      type="button"
                      onClick={handleCancelEdit}
                      style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--color-border)', background: 'white', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                    >
                      <X size={15} /> Annuler
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* Liste du référentiel */}
            <div style={cardStyle}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '16px' }}>
                <h2 style={{ fontSize: '18px', color: 'var(--color-primary)' }}>
                  Référentiel ({skillPagination.total})
                </h2>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  <div style={{ position: 'relative' }}>
                    <Search size={15} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-light)' }} />
                    <input
                      type="text"
                      value={skillSearch}
                      onChange={(e) => setSkillSearch(e.target.value)}
                      placeholder="Filtrer par nom…"
                      style={{ padding: '8px 12px 8px 32px', borderRadius: '8px', border: '1px solid var(--color-border)', fontSize: '14px' }}
                    />
                  </div>
                  <select
                    value={skillCategoryFilter}
                    onChange={(e) => setSkillCategoryFilter(e.target.value)}
                    style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--color-border)', fontSize: '14px', background: 'white' }}
                  >
                    <option value="all">Toutes catégories</option>
                    {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                </div>
              </div>

              {skillsLoading ? (
                <p style={{ color: 'var(--color-text-light)', padding: '20px 0' }}>Chargement du référentiel…</p>
              ) : skills.length === 0 ? (
                <p style={{ color: 'var(--color-text-light)', padding: '20px 0' }}>Aucune compétence trouvée.</p>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                    <thead>
                      <tr style={{ borderBottom: '2px solid var(--color-border)', textAlign: 'left', color: 'var(--color-text-light)' }}>
                        <th style={{ padding: '10px 8px' }}>Nom</th>
                        <th style={{ padding: '10px 8px' }}>Catégorie</th>
                        <th style={{ padding: '10px 8px' }}>Statut</th>
                        <th style={{ padding: '10px 8px', textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {skills.map((skill) => (
                        <tr key={skill._id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                          <td style={{ padding: '10px 8px' }}>
                            <div style={{ fontWeight: 600 }}>{skill.name}</div>
                            {skill.description && (
                              <div style={{ fontSize: '12px', color: 'var(--color-text-light)' }}>{skill.description}</div>
                            )}
                          </td>
                          <td style={{ padding: '10px 8px' }}>
                            {CATEGORY_LABELS[skill.category] || skill.category}
                          </td>
                          <td style={{ padding: '10px 8px' }}>
                            <span style={{
                              padding: '2px 8px',
                              borderRadius: '999px',
                              fontSize: '12px',
                              fontWeight: 600,
                              background: skill.isActive !== false ? '#f0fff4' : '#edf2f7',
                              color: skill.isActive !== false ? '#276749' : '#4a5568',
                            }}>
                              {skill.isActive !== false ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td style={{ padding: '10px 8px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                            <button
                              type="button"
                              onClick={() => handleEditSkill(skill)}
                              title="Modifier"
                              style={{ padding: '6px 8px', borderRadius: '6px', border: '1px solid var(--color-border)', background: 'white', marginRight: '6px' }}
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteSkill(skill)}
                              title="Supprimer"
                              style={{ padding: '6px 8px', borderRadius: '6px', border: '1px solid #fed7d7', background: '#fff5f5', color: 'var(--color-error)' }}
                            >
                              <Trash2 size={14} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px', fontSize: '13px', color: 'var(--color-text-light)' }}>
                <span>Page {skillPagination.page} sur {skillPagination.totalPages}</span>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    disabled={skillPagination.page <= 1 || skillsLoading}
                    onClick={() => fetchSkills(skillPagination.page - 1)}
                    style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid var(--color-border)', background: 'white', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                  >
                    <ChevronLeft size={14} /> Précédent
                  </button>
                  <button
                    type="button"
                    disabled={skillPagination.page >= skillPagination.totalPages || skillsLoading}
                    onClick={() => fetchSkills(skillPagination.page + 1)}
                    style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid var(--color-border)', background: 'white', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                  >
                    Suivant <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;
