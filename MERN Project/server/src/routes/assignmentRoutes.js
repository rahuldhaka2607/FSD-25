import { Router } from 'express';
import {
  createAssignment,
  deleteAssignment,
  getAssignmentSubmissions,
  gradeSubmission,
  gradeSubmissionSchema,
  listAssignments,
  submitAssignment,
  updateAssignment,
} from '../controllers/assignmentController.js';
import { authenticate, authorizeRoles } from '../middleware/authMiddleware.js';
import { uploadDocument } from '../middleware/uploadMiddleware.js';
import { validateBody } from '../middleware/validateRequest.js';

const router = Router();

router.use(authenticate);

router.get('/', listAssignments);
router.post(
  '/',
  authorizeRoles('faculty', 'admin'),
  uploadDocument.single('attachment'),
  createAssignment
);
router.patch(
  '/:id',
  authorizeRoles('faculty', 'admin'),
  uploadDocument.single('attachment'),
  updateAssignment
);
router.delete('/:id', authorizeRoles('faculty', 'admin'), deleteAssignment);

router.post(
  '/:id/submit',
  authorizeRoles('student'),
  uploadDocument.single('file'),
  submitAssignment
);
router.get(
  '/:id/submissions',
  authorizeRoles('faculty', 'admin'),
  getAssignmentSubmissions
);
router.patch(
  '/:id/submissions/:submissionId/grade',
  authorizeRoles('faculty', 'admin'),
  validateBody(gradeSubmissionSchema),
  gradeSubmission
);

export default router;
