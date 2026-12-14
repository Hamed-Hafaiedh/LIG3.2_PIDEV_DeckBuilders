import { Building2, BriefcaseBusiness, ClipboardList } from "lucide-react";
import DashboardLayout from "../components/common/DashboardLayout";
import { useAuth } from "../hooks/useAuth";

const OrganizationDashboard = () => {
  const { currentUser } = useAuth();

  return (
    <DashboardLayout
      title="Espace organisation"
      subtitle="Votre compte organisation est prêt pour la suite du projet."
      icon={Building2}
    >
      <div className="grid gap-5 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <BriefcaseBusiness className="mb-4 text-accent-dark" />
          <p className="text-sm text-slate-500">Profil organisation</p>
          <p className="mt-1 font-bold text-brand-900">
            {currentUser?.nom || "Votre organisation"}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <ClipboardList className="mb-4 text-accent-dark" />
          <p className="text-sm text-slate-500">Fonctionnalités disponibles</p>
          <p className="mt-1 font-bold text-brand-900">
            Préparation des offres
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <Building2 className="mb-4 text-accent-dark" />
          <p className="text-sm text-slate-500">Adresse e-mail</p>
          <p className="mt-1 break-all font-bold text-brand-900">
            {currentUser?.email}
          </p>
        </div>
      </div>
      <section className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
        <h2 className="text-lg font-bold text-brand-900">
          Votre espace est configuré
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-500">
          La création et l’authentification des organisations sont couvertes par
          le Sprint 1. La gestion des postes sera ajoutée dans un sprint
          ultérieur.
        </p>
      </section>
    </DashboardLayout>
  );
};

export default OrganizationDashboard;
