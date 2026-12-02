// src/components/auth/OrganizationRegister.jsx
// ─────────────────────────────────────────────────────────────
// Formulaire d'inscription Organisation
// ─────────────────────────────────────────────────────────────
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, User, MapPin, Building, Mail, AlertCircle, ArrowLeft } from 'lucide-react';
import authService from '../../services/authService';
import { getApiErrorMessage } from '../../api/apiConfig';
import { validateCredentials } from '../../utils/validation';
import { InputField, PasswordField } from '../common/FormFields';

const OrganizationRegister = ({ onBack }) => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    nom: '',
    contact: '',
    adresse: '',
    ville: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
    if (apiError) setApiError('');
  };

  const validate = () => {
    const newErrors = validateCredentials(formData, true);
    if (!formData.nom.trim()) newErrors.nom = "Le nom de l'organisation est requis.";
    if (!formData.contact.trim()) newErrors.contact = 'Le contact est requis.';
    if (!formData.adresse.trim()) newErrors.adresse = "L'adresse est requise.";
    if (!formData.ville.trim()) newErrors.ville = 'La ville est requise.';
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    setApiError('');
    try {
      const { confirmPassword: _confirm, ...dataToSend } = formData;
      await authService.registerOrganization(dataToSend);
      navigate('/login', {
        state: { successMessage: 'Organisation créée ! Connectez-vous.' },
      });
    } catch (err) {
      setApiError(getApiErrorMessage(err, "Une erreur est survenue lors de l'inscription."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      {apiError && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={18} style={{ flexShrink: 0 }} aria-hidden="true" />
          <span>{apiError}</span>
        </div>
      )}

      <InputField id="org-nom" name="nom" label="Nom de l'organisation *" icon={Building2} value={formData.nom} onChange={handleChange} error={errors.nom} placeholder="DevOnDeck" />
      <InputField id="org-contact" name="contact" label="Personne de contact *" icon={User} value={formData.contact} onChange={handleChange} error={errors.contact} placeholder="Amira Ben Salah" />

      <div className="form-row">
        <InputField id="org-adresse" name="adresse" label="Adresse *" icon={MapPin} value={formData.adresse} onChange={handleChange} error={errors.adresse} placeholder="Avenue Habib Bourguiba" />
        <InputField id="org-ville" name="ville" label="Ville *" icon={Building} value={formData.ville} onChange={handleChange} error={errors.ville} placeholder="Tunis" />
      </div>

      <InputField id="org-email" name="email" type="email" label="E-mail professionnel *" icon={Mail} value={formData.email} onChange={handleChange} error={errors.email} placeholder="contact@devondeck.tn" autoComplete="email" />

      <PasswordField id="org-password" name="password" label="Mot de passe *" value={formData.password} onChange={handleChange} error={errors.password} placeholder="Minimum 6 caractères" autoComplete="new-password" />
      <PasswordField id="org-confirmPassword" name="confirmPassword" label="Confirmer le mot de passe *" value={formData.confirmPassword} onChange={handleChange} error={errors.confirmPassword} placeholder="Répétez le mot de passe" autoComplete="new-password" />

      <button type="submit" className="btn-primary" disabled={loading}>
        {loading ? <><div className="spinner" aria-hidden="true" /> Création en cours…</> : 'Créer mon compte organisation'}
      </button>

      <button type="button" onClick={onBack} className="btn-back" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
        <ArrowLeft size={15} aria-hidden="true" />
        Retour
      </button>
    </form>
  );
};

export default OrganizationRegister;
