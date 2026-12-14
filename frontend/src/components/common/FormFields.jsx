import { useState } from "react";
import { AlertCircle, Eye, EyeOff, Lock } from "lucide-react";

const fieldClass = (error) =>
  `w-full rounded-xl border bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:bg-white focus:ring-4 ${error ? "border-red-300 focus:border-red-400 focus:ring-red-100" : "border-slate-200 focus:border-accent focus:ring-cyan-100"}`;

export const InputField = ({
  id,
  name,
  label,
  icon: Icon,
  value,
  onChange,
  error,
  placeholder,
  type = "text",
  autoComplete,
}) => (
  <div className="mb-4">
    <label
      className="mb-1.5 block text-sm font-semibold text-slate-700"
      htmlFor={id}
    >
      {label}
    </label>
    <div className="relative">
      <span
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        aria-hidden="true"
      >
        <Icon size={17} />
      </span>
      <input
        id={id}
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        className={fieldClass(error)}
        placeholder={placeholder}
        autoComplete={autoComplete}
      />
    </div>
    {error && (
      <span
        className="mt-1 flex items-center gap-1 text-xs font-medium text-red-600"
        role="alert"
      >
        <AlertCircle size={13} />
        {error}
      </span>
    )}
  </div>
);

export const PasswordField = ({
  id,
  name,
  label,
  value,
  onChange,
  error,
  placeholder,
  autoComplete,
}) => {
  const [show, setShow] = useState(false);

  return (
    <div className="mb-4">
      <label
        className="mb-1.5 block text-sm font-semibold text-slate-700"
        htmlFor={id}
      >
        {label}
      </label>
      <div className="relative">
        <span
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        >
          <Lock size={17} />
        </span>
        <input
          id={id}
          type={show ? "text" : "password"}
          name={name}
          value={value}
          onChange={onChange}
          className={`${fieldClass(error)} pr-11`}
          placeholder={placeholder}
          autoComplete={autoComplete}
        />
        <button
          type="button"
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-brand-800"
          onClick={() => setShow((visible) => !visible)}
          aria-label={
            show ? "Masquer le mot de passe" : "Afficher le mot de passe"
          }
        >
          {show ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </div>
      {error && (
        <span
          className="mt-1 flex items-center gap-1 text-xs font-medium text-red-600"
          role="alert"
        >
          <AlertCircle size={13} />
          {error}
        </span>
      )}
    </div>
  );
};
