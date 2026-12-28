import { Router } from 'express';
import {
  adminCreateUser,
  adminCreateUserSchema,
  adminSettingsSchema,
  adminUpdateUser,
  adminUpdateUserStatus,
  getActivityLogs,
  getAdminOverview,
  getAdminReportsSummary,
  getSystemSettings,
  listAdminUsers,
  updateSystemSettings,
} from '../controllers/adminController.js';
import { authenticate, authorizeRoles } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validateRequest.js';

const router = Router();

router.use(authenticate, authorizeRoles('admin'));

router.get('/overview', getAdminOverview);
router.get('/users', listAdminUsers);
router.post('/users', validateBody(adminCreateUserSchema), adminCreateUser);
router.patch('/users/:id/status', adminUpdateUserStatus);
router.patch('/users/:id', adminUpdateUser);
router.get('/activity-logs', getActivityLogs);
router.get('/reports', getAdminReportsSummary);
router.get('/settings', getSystemSettings);
router.patch('/settings', validateBody(adminSettingsSchema), updateSystemSettings);

export default router;
