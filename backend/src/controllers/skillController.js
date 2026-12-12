import Skill, { SKILL_CATEGORIES } from '../models/Skill.js';
import { escapeRegex, parsePagination } from '../utils/queryHelpers.js';

const buildSkillFilter = (query, { activeOnly = false } = {}) => {
  const filter = {};

  if (activeOnly) {
    filter.isActive = true;
  } else if (query.isActive === 'true' || query.isActive === 'false') {
    filter.isActive = query.isActive === 'true';
  }

  const category = (query.category || '').toString().trim().toLowerCase();
  if (category && category !== 'all') {
    if (!SKILL_CATEGORIES.includes(category)) {
      const error = new Error(
        `Catégorie invalide. Valeurs acceptées : ${SKILL_CATEGORIES.join(', ')}.`
      );
      error.statusCode = 400;
      throw error;
    }
    filter.category = category;
  }

  const rawSearch = (query.search || '').toString().trim();
  if (rawSearch) {
    const regex = new RegExp(escapeRegex(rawSearch), 'i');
    filter.$or = [{ name: regex }, { description: regex }];
  }

  return filter;
};

/**
 * GET /api/skills
 * Public/shared read-only list of active skills for developer profile & selectors.
 */
export const getPublicSkills = async (req, res, next) => {
  try {
    const filter = buildSkillFilter(req.query, { activeOnly: true });
    const skills = await Skill.find(filter)
      .select('-__v')
      .sort({ category: 1, name: 1 })
      .lean();

    return res.status(200).json({ skills, categories: SKILL_CATEGORIES });
  } catch (err) {
    return next(err);
  }
};

/**
 * US-W47 (DOD-49): GET /api/admin/skills
 * Return paginated list of skills in the repository with filters.
 */
export const getAdminSkills = async (req, res, next) => {
  try {
    const filter = buildSkillFilter(req.query);
    const { page, limit, skip } = parsePagination(req.query, { defaultLimit: 20, maxLimit: 100 });

    const [skills, total, categoryStats] = await Promise.all([
      Skill.find(filter)
        .select('-__v')
        .sort({ category: 1, name: 1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Skill.countDocuments(filter),
      Skill.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
      ]),
    ]);

    const countsByCategory = Object.fromEntries(
      categoryStats.map((entry) => [entry._id, entry.count])
    );
    const totalPages = Math.max(1, Math.ceil(total / limit));

    return res.status(200).json({
      skills,
      pagination: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
      categories: SKILL_CATEGORIES,
      countsByCategory,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * US-W47 (DOD-49): GET /api/admin/skills/:id
 */
export const getSkillById = async (req, res, next) => {
  try {
    const skill = await Skill.findById(req.params.id).select('-__v').lean();
    if (!skill) {
      return res.status(404).json({ message: 'Compétence introuvable.' });
    }
    return res.status(200).json({ skill });
  } catch (err) {
    return next(err);
  }
};

/**
 * US-W47 (DOD-49): POST /api/admin/skills
 * Add a new language or technology to the skills repository.
 */
export const createSkill = async (req, res, next) => {
  try {
    const name = (req.body.name || '').toString().trim();
    if (!name) {
      return res.status(400).json({ message: 'Le nom de la compétence est requis.' });
    }

    const existing = await Skill.findOne({ normalizedName: name.toLowerCase() });
    if (existing) {
      return res.status(409).json({
        message: `La compétence "${existing.name}" existe déjà dans le référentiel.`,
      });
    }

    const skill = await Skill.create({
      name,
      category: req.body.category || 'language',
      description: req.body.description ?? '',
      isActive: req.body.isActive !== undefined ? Boolean(req.body.isActive) : true,
      createdBy: req.user?._id || null,
    });

    return res.status(201).json({
      message: 'Compétence ajoutée au référentiel.',
      skill: skill.toJSON(),
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * US-W47 (DOD-49): PUT /api/admin/skills/:id
 * Update an existing skill in the repository.
 */
export const updateSkill = async (req, res, next) => {
  try {
    const skill = await Skill.findById(req.params.id);
    if (!skill) {
      return res.status(404).json({ message: 'Compétence introuvable.' });
    }

    if (req.body.name !== undefined) {
      const trimmedName = req.body.name.toString().trim();
      if (!trimmedName) {
        return res.status(400).json({ message: 'Le nom de la compétence est requis.' });
      }
      const duplicate = await Skill.findOne({
        normalizedName: trimmedName.toLowerCase(),
        _id: { $ne: skill._id },
      });
      if (duplicate) {
        return res.status(409).json({
          message: `Une autre compétence nommée "${duplicate.name}" existe déjà.`,
        });
      }
      skill.name = trimmedName;
    }

    if (req.body.category !== undefined) {
      skill.category = req.body.category;
    }
    if (req.body.description !== undefined) {
      skill.description = req.body.description;
    }
    if (req.body.isActive !== undefined) {
      skill.isActive = Boolean(req.body.isActive);
    }

    await skill.save();

    return res.status(200).json({
      message: 'Compétence mise à jour.',
      skill: skill.toJSON(),
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * US-W47 (DOD-49): DELETE /api/admin/skills/:id
 * Remove a skill from the repository.
 */
export const deleteSkill = async (req, res, next) => {
  try {
    const deleted = await Skill.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Compétence introuvable.' });
    }
    return res.status(200).json({
      message: 'Compétence supprimée du référentiel.',
      deletedId: req.params.id,
    });
  } catch (err) {
    return next(err);
  }
};
