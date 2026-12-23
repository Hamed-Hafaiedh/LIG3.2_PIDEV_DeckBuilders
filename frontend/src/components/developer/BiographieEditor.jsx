import { useState } from "react";
import { FileText, RotateCcw, Save } from "lucide-react";
import Alert from "../common/Alert";

export const MAX_BIOGRAPHIE_LENGTH = 600;

/**
 * Éditeur de biographie développeur (DOD-130).
 * Permet de saisir, modifier, valider (limite 600 caractères) et annuler.
 */
const BiographieEditor = ({ initialBio = "", onSave }) => {
  const [bio, setBio] = useState(initialBio || "");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const charCount = bio.length;
  const isOverLimit = charCount > MAX_BIOGRAPHIE_LENGTH;
  const hasChanges = bio !== (initialBio || "");

  const handleChange = (event) => {
    setBio(event.target.value);
    if (feedback) {
      setFeedback(null);
    }
  };

  const handleCancel = () => {
    setBio(initialBio || "");
    setFeedback(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isOverLimit) {
      setFeedback({
        type: "error",
        text: `La biographie ne doit pas dépasser ${MAX_BIOGRAPHIE_LENGTH} caractères.`,
      });
      return;
    }

    setSaving(true);
    setFeedback(null);

    try {
      await onSave(bio);
      setFeedback({
        type: "success",
        text: "Votre biographie a été enregistrée.",
      });
    } catch (error) {
      setFeedback({
        type: "error",
        text: error.message || "Impossible d'enregistrer la biographie.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-xl bg-cyan-50 text-brand-800">
          <FileText size={20} />
        </span>
        <div>
          <h2 className="text-lg font-bold text-brand-900">Ma biographie</h2>
          <p className="text-sm text-slate-500">
            Présentez votre parcours, vos expériences et vos objectifs.
          </p>
        </div>
      </div>

      {feedback && <Alert type={feedback.type}>{feedback.text}</Alert>}

      <form onSubmit={handleSubmit}>
        <label
          htmlFor="biographie"
          className="mb-1.5 block text-sm font-semibold text-slate-700"
        >
          Biographie professionnelle
        </label>

        <textarea
          id="biographie"
          value={bio}
          onChange={handleChange}
          rows="4"
          placeholder="Décrivez votre expérience, vos projets et ce que vous recherchez…"
          className={`w-full resize-y rounded-xl border px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:bg-white focus:ring-4 ${
            isOverLimit
              ? "border-red-300 bg-red-50/40 focus:border-red-400 focus:ring-red-100"
              : "border-slate-200 bg-slate-50 focus:border-accent focus:ring-cyan-100"
          }`}
        />

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <span
            className={`text-xs font-medium ${
              isOverLimit ? "text-red-600" : "text-slate-500"
            }`}
          >
            {charCount} / {MAX_BIOGRAPHIE_LENGTH} caractères
          </span>

          {isOverLimit && (
            <span className="text-xs font-semibold text-red-600" role="alert">
              Limite dépassée de {charCount - MAX_BIOGRAPHIE_LENGTH} caractère(s).
              Veuillez raccourcir votre texte.
            </span>
          )}
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={saving || isOverLimit}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-800 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Save size={16} />
            {saving ? "Enregistrement…" : "Enregistrer"}
          </button>

          <button
            type="button"
            onClick={handleCancel}
            disabled={saving || (!hasChanges && !feedback)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RotateCcw size={16} />
            Annuler
          </button>
        </div>
      </form>
    </section>
  );
};

export default BiographieEditor;
