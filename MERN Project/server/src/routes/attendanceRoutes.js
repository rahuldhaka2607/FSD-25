import { Router } from 'express';
import {
  getAttendanceReport,
  getAttendanceSessions,
  getClassRosterForAttendance,
  getMyAttendanceSummary,
  markOrUpdateAttendance,
  upsertSessionSchema,
} from '../controllers/attendanceController.js';
import { authenticate, authorizeRoles } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validateRequest.js';

const router = Router();

router.use(authenticate);

router.get('/my-summary', authorizeRoles('student'), getMyAttendanceSummary);
router.get('/roster', authorizeRoles('faculty', 'admin'), getClassRosterForAttendance);
router.get('/sessions', authorizeRoles('faculty', 'admin'), getAttendanceSessions);
router.post(
  '/sessions',
  authorizeRoles('faculty', 'admin'),
  validateBody(upsertSessionSchema),
  markOrUpdateAttendance
);
router.get('/reports', authorizeRoles('faculty', 'admin'), getAttendanceReport);

export default router;
