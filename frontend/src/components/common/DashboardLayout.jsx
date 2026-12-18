import { Building2, Code2, LogOut, ShieldCheck, UserRound } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import Brand from "./Brand";

const roleLabels = {
  developer: "Développeur",
  organization: "Organisation",
  admin: "Administrateur",
};

const DashboardLayout = ({
  title,
  subtitle,
  icon: PageIcon = Code2,
  children,
}) => {
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();
  const role = currentUser?.role;
  const displayName =
    role === "developer"
      ? `${currentUser?.prenom ?? ""} ${currentUser?.nom ?? ""}`.trim()
      : currentUser?.nom || currentUser?.name || currentUser?.email;
  const RoleIcon =
    role === "organization"
      ? Building2
      : role === "admin"
        ? ShieldCheck
        : UserRound;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-brand-900 text-white shadow-lg">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <Brand />
          <div className="flex items-center gap-3">
            {role === "developer" && (
              <nav className="hidden items-center gap-2 md:flex" aria-label="Navigation développeur">
                <button
                  type="button"
                  onClick={() => navigate("/dashboard/developer")}
                  className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-200 hover:bg-white/10"
                >
                  Tableau de bord
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/dashboard/developer/profil")}
                  className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-200 hover:bg-white/10"
                >
                  Profil professionnel
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/dashboard/developer/postes")}
                  className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-200 hover:bg-white/10"
                >
                  Postes publiés
                </button>
              </nav>
            )}
            <div className="hidden items-center gap-2 text-right sm:flex">
              <RoleIcon size={17} className="text-accent" />
              <div>
                <p className="text-sm font-semibold">
                  {displayName || "Utilisateur"}
                </p>
                <p className="text-xs text-slate-300">
                  {roleLabels[role] || role}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-3 py-2 text-sm font-semibold transition hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-accent"
            >
              <LogOut size={16} />
              <span className="hidden sm:inline">Déconnexion</span>
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-start gap-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-cyan-50 text-brand-800">
            <PageIcon size={25} />
          </span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-brand-900 sm:text-3xl">
              {title}
            </h1>
            <p className="mt-1 text-slate-500">{subtitle}</p>
          </div>
        </div>
        {children}
      </main>
    </div>
  );
};

export default DashboardLayout;
