import { Router } from 'express';
import {
  getProfile,
  updateAvatar,
  updateProfile,
  updateProfileSchema,
} from '../controllers/profileController.js';
import { authenticatePopulated } from '../middleware/authMiddleware.js';
import { uploadAvatar } from '../middleware/uploadMiddleware.js';
import { validateBody } from '../middleware/validateRequest.js';

const router = Router();

router.use(authenticatePopulated);

router.get('/', getProfile);
router.patch('/', validateBody(updateProfileSchema), updateProfile);
router.post('/avatar', uploadAvatar.single('avatar'), updateAvatar);

export default router;
