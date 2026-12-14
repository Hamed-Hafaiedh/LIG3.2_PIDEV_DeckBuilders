import { useState } from "react";
import { Link } from "react-router-dom";
import { Building2, Terminal } from "lucide-react";
import AuthLayout from "./AuthLayout";
import DeveloperRegister from "./DeveloperRegister";
import OrganizationRegister from "./OrganizationRegister";

const Register = () => {
  const [selectedType, setSelectedType] = useState(null);
  const isDeveloper = selectedType === "developer";

  return (
    <AuthLayout>
      {!selectedType ? (
        <>
          <h1 className="mb-2 text-center text-2xl font-bold text-brand-900">
            Créer un compte
          </h1>
          <p className="mb-6 text-center text-sm text-slate-500">
            Choisissez votre type de compte pour commencer
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setSelectedType("developer")}
              className="group rounded-2xl border-2 border-slate-200 bg-slate-50 p-5 text-center transition hover:border-accent hover:bg-white focus:outline-none focus:ring-4 focus:ring-cyan-100"
            >
              <Terminal className="mx-auto mb-3 text-brand-800" size={32} />
              <span className="block font-bold text-brand-900">
                Développeur
              </span>
              <span className="mt-1 block text-xs text-slate-500">
                Trouvez des missions
              </span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedType("organization")}
              className="group rounded-2xl border-2 border-slate-200 bg-slate-50 p-5 text-center transition hover:border-accent hover:bg-white focus:outline-none focus:ring-4 focus:ring-cyan-100"
            >
              <Building2 className="mx-auto mb-3 text-brand-800" size={32} />
              <span className="block font-bold text-brand-900">
                Organisation
              </span>
              <span className="mt-1 block text-xs text-slate-500">
                Recrutez des talents
              </span>
            </button>
          </div>
        </>
      ) : (
        <>
          <h1 className="mb-6 flex items-center justify-center gap-2 text-center text-2xl font-bold text-brand-900">
            {isDeveloper ? <Terminal size={22} /> : <Building2 size={22} />}
            {isDeveloper ? "Compte développeur" : "Compte organisation"}
          </h1>
          {isDeveloper ? (
            <DeveloperRegister onBack={() => setSelectedType(null)} />
          ) : (
            <OrganizationRegister onBack={() => setSelectedType(null)} />
          )}
        </>
      )}
      <p className="mt-6 text-center text-sm text-slate-500">
        Déjà un compte ?{" "}
        <Link
          className="font-bold text-brand-800 hover:text-accent-dark hover:underline"
          to="/login"
        >
          Se connecter
        </Link>
      </p>
    </AuthLayout>
  );
};

export default Register;
