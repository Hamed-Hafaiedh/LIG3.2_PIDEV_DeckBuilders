import { useEffect, useState } from "react";
import {
  AlertTriangle,
  Briefcase,
  Building2,
  Calendar,
  Check,
  Eye,
  Mail,
  MapPin,
  Plus,
  ShieldCheck,
  Trash2,
  UserRound,
  Users,
  X,
} from "lucide-react";
import adminService from "../services/adminService";
import { getApiErrorMessage } from "../api/apiConfig";
import Alert from "../components/common/Alert";
import DashboardLayout from "../components/common/DashboardLayout";

const unwrap = (data, key) => (Array.isArray(data) ? data : data?.[key] || []);

const formatDate = (value) => {
  if (!value) return "Date non renseignée";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "Date non renseignée";
  return parsed.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [skills, setSkills] = useState([]);
  const [posts, setPosts] = useState([]);
  const [newSkill, setNewSkill] = useState("");
  const [activeTab, setActiveTab] = useState("users");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);
  const [postToDelete, setPostToDelete] = useState(null);
  const [deletingPost, setDeletingPost] = useState(false);
  // US-W42 : État pour la fenêtre modale de détail d'un compte
  const [selectedUser, setSelectedUser] = useState(null);
  const [loadingUserDetail, setLoadingUserDetail] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [usersResponse, skillsResponse, postsResponse] =
          await Promise.all([
            adminService.getUsers(),
            adminService.getSkills(),
            adminService.getPosts(),
          ]);
        setUsers(unwrap(usersResponse, "users"));
        setSkills(unwrap(skillsResponse, "skills"));
        setPosts(unwrap(postsResponse, "posts"));
      } catch (error) {
        setMessage({
          text: getApiErrorMessage(
            error,
            "Impossible de charger les données administrateur.",
          ),
        });
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  // US-W42 : Charge les informations complètes d'un compte pour les afficher dans la modale
  const openUserDetail = async (user) => {
    setLoadingUserDetail(true);
    setSelectedUser({ ...user });
    try {
      const detail = await adminService.getUserDetail(user.id);
      setSelectedUser(detail);
    } catch (error) {
      setSelectedUser(null);
      setMessage({
        text: getApiErrorMessage(
          error,
          "Impossible de charger le détail du compte.",
        ),
      });
    } finally {
      setLoadingUserDetail(false);
    }
  };

  const toggleStatus = async (user) => {
    const active = !(user.active ?? user.isActive ?? true);
    try {
      await adminService.updateUserStatus(user.id, active);
      setUsers((previous) =>
        previous.map((item) =>
          item.id === user.id ? { ...item, active } : item,
        ),
      );
      setMessage({
        type: "success",
        text: `Compte ${active ? "réactivé" : "suspendu"}.`,
      });
    } catch (error) {
      setMessage({
        text: getApiErrorMessage(
          error,
          "Impossible de modifier le statut du compte.",
        ),
      });
    }
  };

  const removeUser = async (user) => {
    if (!window.confirm(`Supprimer définitivement le compte ${user.email} ?`)) {
      return;
    }
    try {
      await adminService.deleteUser(user.id);
      setUsers((previous) => previous.filter((item) => item.id !== user.id));
      setMessage({
        type: "success",
        text: "Compte utilisateur supprimé.",
      });
    } catch (error) {
      setMessage({
        text: getApiErrorMessage(
          error,
          "Impossible de supprimer ce compte.",
        ),
      });
    }
  };

  const confirmDeletePost = async () => {
    if (!postToDelete) return;
    setDeletingPost(true);
    try {
      await adminService.deletePost(postToDelete.id);
      setPosts((previous) =>
        previous.filter((item) => item.id !== postToDelete.id),
      );
      setMessage({
        type: "success",
        text: "Poste supprimé avec succès.",
      });
      setPostToDelete(null);
    } catch (error) {
      setMessage({
        text: getApiErrorMessage(
          error,
          "Impossible de supprimer ce poste.",
        ),
      });
    } finally {
      setDeletingPost(false);
    }
  };

  const addSkill = async (event) => {
    event.preventDefault();
    if (!newSkill.trim()) return;
    try {
      const created = await adminService.createSkill(newSkill.trim());
      setSkills((previous) => [...previous, created?.skill || created]);
      setNewSkill("");
      setMessage({
        type: "success",
        text: "Compétence ajoutée au référentiel.",
      });
    } catch (error) {
      setMessage({
        text: getApiErrorMessage(
          error,
          "Impossible d’ajouter cette compétence.",
        ),
      });
    }
  };

  const removeSkill = async (skill) => {
    try {
      await adminService.deleteSkill(skill.id);
      setSkills((previous) => previous.filter((item) => item.id !== skill.id));
      setMessage({
        type: "success",
        text: "Compétence supprimée du référentiel.",
      });
    } catch (error) {
      setMessage({
        text: getApiErrorMessage(
          error,
          "Impossible de supprimer cette compétence.",
        ),
      });
    }
  };

  return (
    <DashboardLayout
      title="Administration"
      subtitle="Gérez les utilisateurs, modérez les postes publiés et administrez le référentiel des compétences."
      icon={ShieldCheck}
    >
      {message && <Alert type={message.type}>{message.text}</Alert>}
      <div className="mb-6 flex flex-wrap gap-2 rounded-xl bg-slate-200/70 p-1">
        <button
          type="button"
          onClick={() => setActiveTab("users")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${activeTab === "users" ? "bg-white text-brand-900 shadow-sm" : "text-slate-600 hover:text-brand-900"}`}
        >
          <Users size={16} />
          Utilisateurs
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("posts")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${activeTab === "posts" ? "bg-white text-brand-900 shadow-sm" : "text-slate-600 hover:text-brand-900"}`}
        >
          <Briefcase size={16} />
          Postes publiés
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("skills")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${activeTab === "skills" ? "bg-white text-brand-900 shadow-sm" : "text-slate-600 hover:text-brand-900"}`}
        >
          <Check size={16} />
          Référentiel des compétences
        </button>
      </div>
      {loading ? (
        <div className="rounded-2xl bg-white p-10 text-center text-sm text-slate-500 shadow-sm">
          Chargement des données…
        </div>
      ) : activeTab === "users" ? (
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-4">
            <h2 className="font-bold text-brand-900">Comptes utilisateurs</h2>
            <p className="mt-1 text-sm text-slate-500">
              Consultez, suspendez, réactivez ou supprimez un compte utilisateur.
            </p>
          </div>
          {users.length ? (
            <div className="divide-y divide-slate-100">
              {users.map((user) => {
                const active = user.active ?? user.isActive ?? true;
                return (
                  <div
                    key={user.id}
                    className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <span className="grid size-10 place-items-center rounded-full bg-cyan-50 text-brand-800">
                        <UserRound size={18} />
                      </span>
                      <div>
                        <p className="font-semibold text-slate-800">
                          {user.name ||
                            `${user.prenom || ""} ${user.nom || ""}`.trim() ||
                            user.email}
                        </p>
                        <p className="text-sm text-slate-500">
                          {user.email} · {user.role || "Utilisateur"}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {/* US-W42 : Bouton pour consulter le détail complet du compte */}
                      <button
                        type="button"
                        onClick={() => openUserDetail(user)}
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-cyan-200 px-3 py-2 text-sm font-semibold text-brand-800 transition hover:bg-cyan-50"
                      >
                        <Eye size={15} />
                        Détails
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleStatus(user)}
                        className={`inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition ${active ? "border border-red-200 text-red-700 hover:bg-red-50" : "border border-emerald-200 text-emerald-700 hover:bg-emerald-50"}`}
                      >
                        {active ? (
                          <>
                            <X size={15} />
                            Suspendre
                          </>
                        ) : (
                          <>
                            <Check size={15} />
                            Réactiver
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeUser(user)}
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100"
                      >
                        <Trash2 size={15} />
                        Supprimer
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="p-8 text-center text-sm text-slate-500">
              Aucun utilisateur à afficher.
            </p>
          )}
        </section>
      ) : activeTab === "posts" ? (
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-4">
            <h2 className="font-bold text-brand-900">Postes publiés</h2>
            <p className="mt-1 text-sm text-slate-500">
              Consultez et modérez les offres publiées par les organisations.
            </p>
          </div>
          {posts.length ? (
            <div className="divide-y divide-slate-100">
              {posts.map((post) => (
                <div key={post.id} className="px-5 py-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold text-slate-800">
                        {post.title}
                      </h3>
                      <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-500">
                        <span className="inline-flex items-center gap-1.5">
                          <Building2 size={14} />
                          {post.organizationName}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar size={14} />
                          {formatDate(post.publishedAt)}
                        </span>
                      </div>
                      {post.description && (
                        <p className="mt-2 line-clamp-2 text-sm text-slate-600">
                          {post.description}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
                      <span className="inline-flex items-center rounded-full bg-cyan-50 px-3 py-1 text-xs font-semibold text-brand-800">
                        {post.requirementsCount}{" "}
                        {post.requirementsCount > 1
                          ? "compétences requises"
                          : "compétence requise"}
                      </span>
                      <button
                        type="button"
                        onClick={() => setPostToDelete(post)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-sm font-semibold text-red-700 transition hover:bg-red-100"
                      >
                        <Trash2 size={15} />
                        Supprimer
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="p-8 text-center text-sm text-slate-500">
              Aucun poste publié pour le moment.
            </p>
          )}
        </section>
      ) : (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-bold text-brand-900">
            Référentiel des compétences
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Les compétences proposées aux développeurs sont centralisées ici.
          </p>
          <form onSubmit={addSkill} className="mt-5 flex gap-2">
            <input
              value={newSkill}
              onChange={(event) => setNewSkill(event.target.value)}
              placeholder="Ex. React"
              className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-accent focus:bg-white focus:ring-4 focus:ring-cyan-100"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-brand-800 px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
            >
              <Plus size={16} />
              Ajouter
            </button>
          </form>
          <div className="mt-5 flex flex-wrap gap-2">
            {skills.length ? (
              skills.map((skill) => (
                <span
                  key={skill.id || skill.name}
                  className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-2 text-sm text-slate-700"
                >
                  {skill.name || skill}
                  <button
                    type="button"
                    onClick={() => removeSkill(skill)}
                    className="text-slate-400 hover:text-red-600"
                    aria-label={`Supprimer ${skill.name || skill}`}
                  >
                    <Trash2 size={14} />
                  </button>
                </span>
              ))
            ) : (
              <p className="text-sm text-slate-500">
                Aucune compétence à afficher.
              </p>
            )}
          </div>
        </section>
      )}

      {postToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-post-modal-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-red-50 text-red-600">
                <AlertTriangle size={20} />
              </span>
              <div>
                <h3
                  id="delete-post-modal-title"
                  className="text-base font-bold text-slate-900"
                >
                  Supprimer ce poste ?
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Vous êtes sur le point de supprimer définitivement{" "}
                  <span className="font-semibold text-slate-800">
                    {postToDelete.title}
                  </span>{" "}
                  ({postToDelete.organizationName}). Cette action est
                  irréversible.
                </p>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                disabled={deletingPost}
                onClick={() => setPostToDelete(null)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Annuler
              </button>
              <button
                type="button"
                disabled={deletingPost}
                onClick={confirmDeletePost}
                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
              >
                <Trash2 size={15} />
                {deletingPost ? "Suppression…" : "Supprimer"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* US-W42 : Modale d'affichage des informations détaillées d'un compte */}
      {selectedUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="user-detail-modal-title"
        >
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-full bg-cyan-50 text-brand-800">
                  {selectedUser.role === "organization" ? (
                    <Building2 size={20} />
                  ) : (
                    <UserRound size={20} />
                  )}
                </span>
                <div>
                  <h3
                    id="user-detail-modal-title"
                    className="text-lg font-bold text-brand-900"
                  >
                    {selectedUser.name || selectedUser.email}
                  </h3>
                  <p className="text-xs font-semibold text-slate-500">
                    {selectedUser.role === "developer"
                      ? "Compte développeur"
                      : selectedUser.role === "organization"
                        ? "Compte organisation"
                        : "Compte utilisateur"}{" "}
                    · {selectedUser.active ? "Actif" : "Suspendu"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                aria-label="Fermer la fiche"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={18} />
              </button>
            </div>

            {loadingUserDetail ? (
              <p className="py-8 text-center text-sm text-slate-500">
                Chargement des détails…
              </p>
            ) : (
              <div className="mt-4 space-y-3 text-sm text-slate-700">
                <div className="flex items-center gap-2">
                  <Mail size={15} className="text-slate-400" />
                  <span className="font-semibold">E-mail :</span>{" "}
                  <span>{selectedUser.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin size={15} className="text-slate-400" />
                  <span className="font-semibold">Adresse :</span>{" "}
                  <span>
                    {[selectedUser.adresse, selectedUser.ville]
                      .filter(Boolean)
                      .join(", ") || "Non renseignée"}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar size={15} className="text-slate-400" />
                  <span className="font-semibold">Date d&apos;inscription :</span>{" "}
                  <span>{formatDate(selectedUser.dateInscription)}</span>
                </div>

                {/* Informations spécifiques selon le rôle */}
                {selectedUser.role === "developer" && (
                  <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50 p-4 space-y-2">
                    <p>
                      <span className="font-semibold">Nom :</span>{" "}
                      {selectedUser.nom || "—"} ·{" "}
                      <span className="font-semibold">Prénom :</span>{" "}
                      {selectedUser.prenom || "—"}
                    </p>
                    <p>
                      <span className="font-semibold">Biographie :</span>{" "}
                      {selectedUser.biographie || "Aucune biographie renseignée."}
                    </p>
                    {(selectedUser.langagesPrincipaux || []).length > 0 && (
                      <p>
                        <span className="font-semibold">Langages principaux :</span>{" "}
                        {selectedUser.langagesPrincipaux.join(", ")}
                      </p>
                    )}
                    {(selectedUser.competencesSupplementaires || []).length > 0 && (
                      <p>
                        <span className="font-semibold">Compétences :</span>{" "}
                        {selectedUser.competencesSupplementaires.join(", ")}
                      </p>
                    )}
                  </div>
                )}

                {selectedUser.role === "organization" && (
                  <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50 p-4 space-y-2">
                    <p>
                      <span className="font-semibold">Organisation :</span>{" "}
                      {selectedUser.nomOrganisation || "—"}
                    </p>
                    <p>
                      <span className="font-semibold">Contact :</span>{" "}
                      {selectedUser.contact || "Non renseigné"}
                    </p>
                    <p>
                      <span className="font-semibold">Postes publiés :</span>{" "}
                      {selectedUser.nombrePostes ?? 0}
                    </p>
                  </div>
                )}
              </div>
            )}

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="rounded-lg bg-brand-800 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default AdminDashboard;