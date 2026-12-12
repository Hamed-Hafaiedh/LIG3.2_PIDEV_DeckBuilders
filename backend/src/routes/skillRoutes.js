import { Router } from 'express';
import {
  getPublicSkills,
  getAdminSkills,
  getSkillById,
  createSkill,
  updateSkill,
  deleteSkill,
} from '../controllers/skillController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const publicSkillRouter = Router();
publicSkillRouter.get('/', getPublicSkills);

const adminSkillRouter = Router();
adminSkillRouter.use(protect, authorizeRoles('admin'));

// US-W47 (DOD-49): Gestion du référentiel des compétences (admin)
adminSkillRouter.get('/', getAdminSkills);
adminSkillRouter.get('/:id', getSkillById);
adminSkillRouter.post('/', createSkill);
adminSkillRouter.put('/:id', updateSkill);
adminSkillRouter.delete('/:id', deleteSkill);

export { publicSkillRouter, adminSkillRouter };
