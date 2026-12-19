import { useEffect, useState } from "react";
import {
  Check,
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

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [skills, setSkills] = useState([]);
  const [newSkill, setNewSkill] = useState("");
  const [activeTab, setActiveTab] = useState("users");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [usersResponse, skillsResponse] = await Promise.all([
          adminService.getUsers(),
          adminService.getSkills(),
        ]);
        setUsers(unwrap(usersResponse, "users"));
        setSkills(unwrap(skillsResponse, "skills"));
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
      subtitle="Gérez les utilisateurs et le référentiel centralisé des compétences."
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
              Consultez, suspendez ou supprimez un compte utilisateur.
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
                    <div className="flex items-center gap-2">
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
    </DashboardLayout>
  );
};

export default AdminDashboard;