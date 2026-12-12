import mongoose from 'mongoose';
import User from '../models/User.js';
import Skill from '../models/Skill.js';

const MAX_TOP_LANGUAGES = 5;
const MAX_ADDITIONAL_SKILLS = 15;

const normalizeSkillIds = (ids) => {
  if (!Array.isArray(ids)) return [];
  const unique = [...new Set(ids.map((id) => String(id).trim()).filter(Boolean))];
  for (const id of unique) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      const err = new Error(`Identifiant de compétence invalide : ${id}`);
      err.statusCode = 400;
      throw err;
    }
  }
  return unique;
};

const normalizeExternalUrl = (raw) => {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
};

/**
 * GET /api/developers/profile/me
 * Récupère le profil professionnel complet du développeur connecté.
 */
export const getMyDeveloperProfile = async (req, res, next) => {
  try {
    const developer = await User.findById(req.user._id)
      .populate('topLanguages', 'name category description')
      .populate('additionalSkills', 'name category description');

    if (!developer) {
      return res.status(404).json({ message: 'Profil développeur introuvable.' });
    }

    return res.status(200).json({ profile: developer.toJSON() });
  } catch (err) {
    return next(err);
  }
};

/**
 * POST & PUT /api/developers/profile
 * Crée ou met à jour le profil professionnel développeur (US-W05 / DOD-7).
 */
export const upsertDeveloperProfile = async (req, res, next) => {
  try {
    const {
      titre = '',
      bio = '',
      topLanguages = [],
      additionalSkills = [],
      githubUrl = '',
      linkedinUrl = '',
      portfolioUrl = '',
      ville,
      adresse,
    } = req.body;

    const cleanTitre = String(titre).trim();
    const cleanBio = String(bio).trim();

    if (!cleanTitre) {
      return res.status(400).json({
        message: 'Le titre professionnel est requis (ex: Développeur Full-Stack MERN).',
      });
    }

    if (!cleanBio || cleanBio.length < 20) {
      return res.status(400).json({
        message: 'La bio professionnelle est requise et doit contenir au moins 20 caractères.',
      });
    }

    const topLangIds = normalizeSkillIds(topLanguages);
    const addSkillIds = normalizeSkillIds(additionalSkills);

    if (topLangIds.length === 0) {
      return res.status(400).json({
        message: 'Veuillez sélectionner au moins 1 langage principal (maximum 5).',
      });
    }

    if (topLangIds.length > MAX_TOP_LANGUAGES) {
      return res.status(400).json({
        message: `Vous ne pouvez sélectionner que ${MAX_TOP_LANGUAGES} langages principaux au maximum.`,
      });
    }

    if (addSkillIds.length > MAX_ADDITIONAL_SKILLS) {
      return res.status(400).json({
        message: `Maximum ${MAX_ADDITIONAL_SKILLS} compétences supplémentaires autorisées.`,
      });
    }

    const overlap = addSkillIds.filter((id) => topLangIds.includes(id));
    if (overlap.length > 0) {
      return res.status(400).json({
        message: 'Une compétence ne peut pas figurer à la fois dans les langages principaux et supplémentaires.',
      });
    }

    const allIds = [...topLangIds, ...addSkillIds];
    const validSkills = await Skill.find({
      _id: { $in: allIds },
      isActive: true,
    }).select('_id category');

    if (validSkills.length !== allIds.length) {
      return res.status(400).json({
        message: 'Une ou plusieurs compétences sélectionnées sont invalides ou désactivées.',
      });
    }

    // Vérifier que les topLanguages appartiennent bien à la catégorie 'language'
    const skillCategoryMap = new Map(validSkills.map((s) => [s._id.toString(), s.category]));
    const nonLanguageInTop = topLangIds.find((id) => skillCategoryMap.get(id) !== 'language');
    if (nonLanguageInTop) {
      return res.status(400).json({
        message: 'Seuls les langages de programmation peuvent être ajoutés dans vos Top 5 langages.',
      });
    }

    const developer = await User.findById(req.user._id);
    if (!developer) {
      return res.status(404).json({ message: 'Développeur introuvable.' });
    }

    developer.titre = cleanTitre;
    developer.bio = cleanBio;
    developer.topLanguages = topLangIds;
    developer.additionalSkills = addSkillIds;
    developer.githubUrl = normalizeExternalUrl(githubUrl);
    developer.linkedinUrl = normalizeExternalUrl(linkedinUrl);
    developer.portfolioUrl = normalizeExternalUrl(portfolioUrl);
    if (ville !== undefined) developer.ville = String(ville).trim();
    if (adresse !== undefined) developer.adresse = String(adresse).trim();
    developer.profileCompleted = true;

    await developer.save();

    const populated = await User.findById(developer._id)
      .populate('topLanguages', 'name category description')
      .populate('additionalSkills', 'name category description');

    return res.status(200).json({
      message: 'Profil professionnel développeur enregistré avec succès.',
      profile: populated.toJSON(),
    });
  } catch (err) {
    return next(err);
  }
};