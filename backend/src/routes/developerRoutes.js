import { Router } from 'express';
import {
  getMyDeveloperProfile,
  upsertDeveloperProfile,
} from '../controllers/developerProfileController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const developerRouter = Router();

developerRouter.use(protect, authorizeRoles('developer'));

developerRouter.get('/profile/me', getMyDeveloperProfile);
developerRouter.post('/profile', upsertDeveloperProfile);
developerRouter.put('/profile', upsertDeveloperProfile);

export default developerRouter;