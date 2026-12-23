import { useState } from "react";
import { AlertCircle, Eye, EyeOff, Lock } from "lucide-react";

const fieldClass = (error) =>
  `w-full rounded-xl border bg-white/[0.07] py-3.5 pl-11 pr-4 text-base text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-300 focus:bg-white/[0.1] focus:ring-4 focus:ring-cyan-300/15 ${error ? "border-red-400 focus:border-red-400 focus:ring-red-400/20" : "border-white/15"}`;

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
      className="mb-1.5 block text-sm font-semibold text-slate-200"
      htmlFor={id}
    >
      {label}
    </label>
    <div className="relative">
      <span
        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-cyan-300"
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
        className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-300"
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
        className="mb-1.5 block text-sm font-semibold text-slate-200"
        htmlFor={id}
      >
        {label}
      </label>
      <div className="relative">
        <span
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-cyan-300"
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
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-300 transition hover:bg-white/10 hover:text-cyan-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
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
          className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-300"
          role="alert"
        >
          <AlertCircle size={13} />
          {error}
        </span>
      )}
    </div>
  );
};
