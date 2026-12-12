import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const signToken = (user) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not configured.');
  }
  return jwt.sign(
    { id: user._id.toString(), role: user.role },
    secret,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

const registerWithRole = async (req, res, next, role, payload) => {
  try {
    const email = (payload.email || '').trim().toLowerCase();
    if (!email) {
      return res.status(400).json({ message: "L'adresse e-mail est requise." });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: 'Cette adresse e-mail est déjà utilisée.' });
    }

    const user = await User.create({ ...payload, email, role });
    return res.status(201).json({
      message: 'Compte créé avec succès.',
      user: user.toJSON(),
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * POST /api/auth/register/developer
 */
export const registerDeveloper = (req, res, next) => {
  const { nom, prenom, email, adresse, ville, password } = req.body;
  return registerWithRole(req, res, next, 'developer', {
    nom,
    prenom,
    email,
    adresse,
    ville,
    password,
  });
};

/**
 * POST /api/auth/register/organization
 */
export const registerOrganization = (req, res, next) => {
  const { nom, contact, adresse, ville, email, password } = req.body;
  return registerWithRole(req, res, next, 'organization', {
    nom,
    contact,
    adresse,
    ville,
    email,
    password,
  });
};

/**
 * POST /api/auth/login
 */
export const login = async (req, res, next) => {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    const { password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "L'e-mail et le mot de passe sont requis." });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Identifiants incorrects.' });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: 'Ce compte est désactivé.' });
    }

    const token = signToken(user);
    return res.status(200).json({
      token,
      user: user.toJSON(),
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * GET /api/auth/me
 */
export const getMe = (req, res) => {
  res.status(200).json({ user: req.user.toJSON() });
};
