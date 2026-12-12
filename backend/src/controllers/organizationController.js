import User from '../models/User.js';
import Organization from '../models/Organization.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validation métier complète pour l'inscription d'une organisation (US-W19 / DOD-21)
 */
const validateOrganizationPayload = (body) => {
  const nom = String(body.nom || '').trim();
  const contact = String(body.contact || '').trim();
  const adresse = String(body.adresse || '').trim();
  const ville = String(body.ville || '').trim();
  const gouvernorat = String(body.gouvernorat || '').trim();
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');

  const errors = {};

  if (!nom || nom.length < 2) {
    errors.nom = "Le nom de l'organisation est requis (minimum 2 caractères).";
  }
  if (!contact || contact.length < 2) {
    errors.contact = 'La personne de contact est requise (minimum 2 caractères).';
  }
  if (!adresse || adresse.length < 3) {
    errors.adresse = "L'adresse de l'organisation est requise (minimum 3 caractères).";
  }
  if (!ville || ville.length < 2) {
    errors.ville = 'La ville est requise.';
  }
  if (!email) {
    errors.email = "L'adresse e-mail professionnelle est requise.";
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = "Format d'adresse e-mail invalide.";
  }
  if (!password) {
    errors.password = 'Le mot de passe est requis.';
  } else if (password.length < 6) {
    errors.password = 'Le mot de passe doit contenir au moins 6 caractères.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    cleanData: {
      nom,
      contact,
      adresse,
      ville,
      gouvernorat,
      email,
      password,
    },
  };
};

/**
 * POST /api/auth/register/organization (et POST /api/organizations/register)
 * Crée le compte utilisateur (role: 'organization') + l'entrée dans la table Organization.
 */
export const registerOrganizationAccount = async (req, res, next) => {
  try {
    const { isValid, errors, cleanData } = validateOrganizationPayload(req.body);

    if (!isValid) {
      const firstError = Object.values(errors)[0];
      return res.status(400).json({
        message: firstError,
        errors,
      });
    }

    const { nom, contact, adresse, ville, gouvernorat, email, password } = cleanData;

    const [existingUser, existingOrg] = await Promise.all([
      User.findOne({ email }),
      Organization.findOne({ email }),
    ]);

    if (existingUser || existingOrg) {
      return res.status(409).json({
        message: 'Cette adresse e-mail est déjà utilisée par un autre compte.',
      });
    }

    const user = await User.create({
      role: 'organization',
      nom,
      contact,
      adresse,
      ville,
      email,
      password,
    });

    try {
      const organization = await Organization.create({
        userId: user._id,
        nom,
        contact,
        email,
        adresse,
        ville,
        gouvernorat,
      });

      return res.status(201).json({
        message: 'Compte organisation créé avec succès.',
        user: user.toJSON(),
        organization: organization.toJSON(),
      });
    } catch (orgErr) {
      // Rollback de l'utilisateur si la création dans la table Organization échoue
      await User.findByIdAndDelete(user._id);
      throw orgErr;
    }
  } catch (err) {
    return next(err);
  }
};

/**
 * GET /api/organizations/me
 * Récupère les détails de l'organisation connectée.
 */
export const getMyOrganization = async (req, res, next) => {
  try {
    const organization = await Organization.findOne({ userId: req.user._id });
    if (!organization) {
      return res.status(404).json({ message: 'Fiche organisation introuvable.' });
    }
    return res.status(200).json({
      user: req.user.toJSON(),
      organization: organization.toJSON(),
    });
  } catch (err) {
    return next(err);
  }
};