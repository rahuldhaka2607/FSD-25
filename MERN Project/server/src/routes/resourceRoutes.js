import { Router } from 'express';
import {
  createResource,
  deleteResource,
  getMyBookmarks,
  listResources,
  recordResourceDownload,
  toggleBookmark,
  updateResource,
} from '../controllers/resourceController.js';
import { authenticate, authorizeRoles } from '../middleware/authMiddleware.js';
import { uploadDocument } from '../middleware/uploadMiddleware.js';

const router = Router();

router.use(authenticate);

router.get('/bookmarks', getMyBookmarks);
router.get('/', listResources);
router.post(
  '/',
  authorizeRoles('faculty', 'admin'),
  uploadDocument.single('file'),
  createResource
);
router.patch('/:id', authorizeRoles('faculty', 'admin'), updateResource);
router.delete('/:id', authorizeRoles('faculty', 'admin'), deleteResource);
router.post('/:id/download', recordResourceDownload);
router.post('/:id/bookmark', toggleBookmark);

export default router;
