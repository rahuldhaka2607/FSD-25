import { Router } from 'express';
import {
  getFacultyDashboard,
  getStudentDashboard,
  globalSearch,
} from '../controllers/dashboardController.js';
import { authenticate, authorizeRoles } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authenticate);

router.get('/student', authorizeRoles('student'), getStudentDashboard);
router.get('/faculty', authorizeRoles('faculty'), getFacultyDashboard);
router.get('/search', globalSearch);

export default router;
