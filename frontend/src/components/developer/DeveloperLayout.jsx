import { useEffect, useRef, useState } from "react";
import { BriefcaseBusiness, ChevronDown, Home, LogOut, UserRound } from "lucide-react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

const DeveloperLayout = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const displayName =
    `${currentUser?.prenom ?? ""} ${currentUser?.nom ?? ""}`.trim() ||
    currentUser?.email ||
    "Développeur";
  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  useEffect(() => {
    const closeMenu = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", closeMenu);
    return () => document.removeEventListener("mousedown", closeMenu);
  }, []);

  useEffect(() => setMenuOpen(false), [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navItems = [
    { to: "/dashboard/developer", label: "Accueil", icon: Home, end: true },
    { to: "/dashboard/developer/postes", label: "Postes", icon: BriefcaseBusiness },
    { to: "/dashboard/developer/profil", label: "Profil", icon: UserRound },
  ];

  return (
    <div className="min-h-screen bg-[#0B1020] text-slate-100">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-white/10 bg-[#0E1528] px-5 py-6 md:flex md:flex-col">
        <Link to="/dashboard/developer" className="flex items-center gap-3">
          <div className="grid size-11 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500 to-cyan-400 text-xl font-black text-white">D</div>
          <span className="text-xl font-black">Dev<span className="text-cyan-300">OnDeck</span></span>
        </Link>
        <nav className="mt-10 space-y-2" aria-label="Navigation développeur">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  isActive
                    ? "bg-cyan-300/15 text-cyan-200 shadow-[inset_3px_0_0_#22D3EE]"
                    : "text-slate-300 hover:bg-white/5 hover:text-white"
                }`
              }
            >
              <Icon size={20} />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <header className="fixed right-0 top-0 z-20 flex h-16 items-center justify-end border-b border-white/10 bg-[#0B1020]/90 px-4 backdrop-blur md:left-64 md:px-8">
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-1.5 pr-2 text-sm font-semibold hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
          >
            <span className="grid size-9 place-items-center rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-400 text-sm font-black">{initials || "D"}</span>
            <span className="hidden max-w-40 truncate sm:block">{displayName}</span>
            <ChevronDown size={16} />
          </button>
          {menuOpen && (
            <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border border-white/10 bg-[#151C32] py-2 shadow-2xl">
              <Link to="/dashboard/developer/profil" className="block px-4 py-2.5 text-sm hover:bg-white/5">Mon profil</Link>
              <div className="my-2 border-t border-white/10" />
              <button type="button" onClick={handleLogout} className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-red-300 hover:bg-white/5">
                <LogOut size={16} /> Déconnexion
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="pb-24 pt-16 md:ml-64 md:pb-8">{children}</main>

      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t border-white/10 bg-[#0E1528]/95 px-2 py-2 backdrop-blur md:hidden" aria-label="Navigation mobile développeur">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 rounded-lg py-2 text-xs font-semibold ${isActive ? "text-cyan-300" : "text-slate-400"}`
            }
          >
            <Icon size={20} />
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
};

export default DeveloperLayout;
