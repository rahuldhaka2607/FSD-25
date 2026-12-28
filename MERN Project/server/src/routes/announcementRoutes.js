import { Router } from 'express';
import {
  announcementSchema,
  createAnnouncement,
  deleteAnnouncement,
  listAnnouncements,
  markAnnouncementRead,
  updateAnnouncement,
} from '../controllers/announcementController.js';
import { authenticate, authorizeRoles } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validateRequest.js';

const router = Router();

router.use(authenticate);

router.get('/', listAnnouncements);
router.post(
  '/',
  authorizeRoles('admin', 'faculty'),
  validateBody(announcementSchema),
  createAnnouncement
);
router.patch('/:id', authorizeRoles('admin', 'faculty'), updateAnnouncement);
router.delete('/:id', authorizeRoles('admin', 'faculty'), deleteAnnouncement);
router.post('/:id/read', markAnnouncementRead);

export default router;
