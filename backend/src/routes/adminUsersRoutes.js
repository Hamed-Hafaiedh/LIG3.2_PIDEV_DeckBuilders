import { Router } from 'express';
import { getUsers, getUserById } from '../controllers/adminUsersController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect, authorizeRoles('admin'));

// US-W41 (DOD-43): Consultation des utilisateurs (admin)
router.get('/', getUsers);
router.get('/:id', getUserById);

export default router;
