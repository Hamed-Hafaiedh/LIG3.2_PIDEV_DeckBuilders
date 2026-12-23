import { useState } from "react";
import { Link } from "react-router-dom";
import AuthLayout from "./AuthLayout";
import DeveloperRegister from "./DeveloperRegister";
import OrganizationRegister from "./OrganizationRegister";

const Register = () => {
  const [selectedType, setSelectedType] = useState(null);
  const isDeveloper = selectedType === "developer";
  const [sharedValues, setSharedValues] = useState({
    adresse: "",
    ville: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const handleSharedChange = ({ target: { name, value } }) => {
    setSharedValues((previous) => ({ ...previous, [name]: value }));
  };

  return (
    <AuthLayout wide>
      <h1 className="text-center text-3xl font-bold text-[#F1F5F9]">
        Quel est votre rôle ?
      </h1>
      <fieldset className="mt-7 grid gap-4 md:grid-cols-2" aria-label="Rôle du compte">
        <legend className="sr-only">Choisissez votre rôle</legend>
        <label className={`role-card role-card-cyan ${selectedType && !isDeveloper ? "role-card-muted" : ""} ${isDeveloper ? "role-card-selected" : ""}`}>
          <input
            className="sr-only"
            type="radio"
            name="role"
            value="developer"
            checked={isDeveloper}
            onChange={() => setSelectedType("developer")}
          />
          <span className="role-check" aria-hidden="true">✓</span>
          <svg className="role-illustration" viewBox="0 0 220 130" role="img" aria-label="Ordinateur portable développeur">
            <rect x="35" y="18" width="150" height="92" rx="10" fill="#11182E" stroke="#22D3EE" strokeWidth="3" />
            <rect x="47" y="30" width="126" height="68" rx="5" fill="#0B1020" />
            <g className="code-lines" stroke="#22D3EE" strokeWidth="5" strokeLinecap="round">
              <path d="M62 48H98" /><path d="M62 65H125" /><path d="M62 82H111" />
            </g>
            <path d="M24 110H196L184 122H36Z" fill="#22D3EE" />
          </svg>
          <span className="block text-xl font-bold text-[#F1F5F9]">Développeur</span>
          <span className="mt-2 block text-base leading-6 text-[#B6C2D9]">
            Trouvez des missions qui valorisent vos compétences.
          </span>
        </label>

        <label className={`role-card role-card-violet ${selectedType && isDeveloper ? "role-card-muted" : ""} ${selectedType === "organization" ? "role-card-selected" : ""}`}>
          <input
            className="sr-only"
            type="radio"
            name="role"
            value="organization"
            checked={selectedType === "organization"}
            onChange={() => setSelectedType("organization")}
          />
          <span className="role-check" aria-hidden="true">✓</span>
          <svg className="role-illustration" viewBox="0 0 220 130" role="img" aria-label="Bâtiment organisation">
            <rect x="46" y="22" width="128" height="96" rx="8" fill="#11182E" stroke="#A78BFA" strokeWidth="3" />
            <g className="building-windows" fill="#A78BFA">
              <rect x="67" y="43" width="18" height="14" rx="2" /><rect x="101" y="43" width="18" height="14" rx="2" /><rect x="135" y="43" width="18" height="14" rx="2" />
              <rect x="67" y="72" width="18" height="14" rx="2" /><rect x="101" y="72" width="18" height="14" rx="2" /><rect x="135" y="72" width="18" height="14" rx="2" />
            </g>
            <rect x="98" y="101" width="24" height="17" fill="#A78BFA" />
          </svg>
          <span className="block text-xl font-bold text-[#F1F5F9]">Organisation</span>
          <span className="mt-2 block text-base leading-6 text-[#B6C2D9]">
            Recrutez les talents qui feront avancer vos projets.
          </span>
        </label>
      </fieldset>

      {selectedType && (
        <div className={`registration-form mt-8 ${isDeveloper ? "registration-cyan" : "registration-violet"}`}>
          {isDeveloper ? (
            <DeveloperRegister sharedValues={sharedValues} onSharedChange={handleSharedChange} />
          ) : (
            <OrganizationRegister sharedValues={sharedValues} onSharedChange={handleSharedChange} />
          )}
        </div>
      )}
      <p className="mt-6 text-center text-base text-[#B6C2D9]">
        Déjà un compte ?{" "}
        <Link
          className="font-bold text-cyan-300 hover:text-cyan-200 hover:underline"
          to="/login"
        >
          Se connecter
        </Link>
      </p>
    </AuthLayout>
  );
};

export default Register;
