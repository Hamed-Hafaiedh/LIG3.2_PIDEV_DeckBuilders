import User from '../models/User.js';
import { escapeRegex, parsePagination } from '../utils/queryHelpers.js';

const ALLOWED_ROLE_FILTERS = ['all', 'developer', 'organization'];
const ALLOWED_SORT_FIELDS = ['createdAt', 'nom', 'email', 'ville', 'role'];

/**
 * US-W41 (DOD-43): GET /api/admin/users
 * Return paginated list of developers and organizations with role/search filtering.
 */
export const getUsers = async (req, res, next) => {
  try {
    const roleParam = (req.query.role || 'all').toString().trim().toLowerCase();
    if (!ALLOWED_ROLE_FILTERS.includes(roleParam)) {
      return res.status(400).json({
        message: `Filtre rôle invalide. Valeurs acceptées : ${ALLOWED_ROLE_FILTERS.join(', ')}.`,
      });
    }

    const filter =
      roleParam === 'all'
        ? { role: { $in: ['developer', 'organization'] } }
        : { role: roleParam };

    if (req.query.isActive === 'true' || req.query.isActive === 'false') {
      filter.isActive = req.query.isActive === 'true';
    }

    const rawSearch = (req.query.search || '').toString().trim();
    if (rawSearch) {
      const regex = new RegExp(escapeRegex(rawSearch), 'i');
      filter.$or = [
        { nom: regex },
        { prenom: regex },
        { contact: regex },
        { email: regex },
        { ville: regex },
      ];
    }

    const sortBy = ALLOWED_SORT_FIELDS.includes(req.query.sortBy)
      ? req.query.sortBy
      : 'createdAt';
    const order = req.query.order === 'asc' ? 1 : -1;

    const { page, limit, skip } = parsePagination(req.query, { defaultLimit: 10, maxLimit: 100 });

    const [users, total, developers, organizations] = await Promise.all([
      User.find(filter)
        .select('-password -__v')
        .sort({ [sortBy]: order })
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(filter),
      User.countDocuments({ role: 'developer' }),
      User.countDocuments({ role: 'organization' }),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limit));

    return res.status(200).json({
      users,
      pagination: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
      counts: {
        developers,
        organizations,
        total: developers + organizations,
      },
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * US-W41 (DOD-43): GET /api/admin/users/:id
 * Return detailed profile information for a single user (excluding password).
 */
export const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password -__v').lean();
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur introuvable.' });
    }
    return res.status(200).json({ user });
  } catch (err) {
    return next(err);
  }
};
