import { Router } from 'express';
import {
  registerDeveloper,
  registerOrganization,
  login,
  getMe,
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/register/developer', registerDeveloper);
router.post('/register/organization', registerOrganization);
router.post('/login', login);
router.get('/me', protect, getMe);

export default router;
