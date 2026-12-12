import { Router } from 'express';
import {
  registerOrganizationAccount,
  getMyOrganization,
} from '../controllers/organizationController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const organizationRouter = Router();

// Endpoint public d'inscription organisation (US-W19)
organizationRouter.post('/register', registerOrganizationAccount);

// Endpoint protégé pour consulter la fiche organisation connectée
organizationRouter.get('/me', protect, authorizeRoles('organization'), getMyOrganization);

export default organizationRouter;