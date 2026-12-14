import { Link } from "react-router-dom";
import Brand from "../common/Brand";

const AuthLayout = ({ title, children }) => (
  <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-950 via-brand-900 to-brand-800 px-4 py-8">
    <div className="w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl">
      <div className="bg-brand-900 px-6 py-8 text-center sm:px-10">
        <Link to="/login" className="inline-flex">
          <Brand />
        </Link>
        <img
          src="/hero-devondeck.svg"
          alt="Illustration de la plateforme DevOnDeck"
          className="mx-auto mt-5 h-28 w-full object-contain opacity-90"
        />
        <p className="mt-3 text-sm text-slate-300">
          La plateforme des développeurs et organisations
        </p>
      </div>
      <div className="px-6 py-8 sm:px-10">
        {title && (
          <h1 className="mb-6 text-center text-2xl font-bold text-brand-900">
            {title}
          </h1>
        )}
        {children}
      </div>
    </div>
  </div>
);

export default AuthLayout;
