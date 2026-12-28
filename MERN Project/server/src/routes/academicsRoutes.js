import { Router } from 'express';
import {
  bulkEnrollmentSchema,
  bulkEnrollSection,
  courseSchema,
  createCourse,
  createDepartment,
  createEnrollment,
  createFacultyAssignment,
  createSection,
  createSemester,
  createSubject,
  deleteFacultyAssignment,
  deleteSubject,
  departmentSchema,
  enrollmentSchema,
  facultyAssignmentSchema,
  getAcademicStructure,
  getEnrollments,
  getFacultyAssignments,
  removeEnrollment,
  sectionSchema,
  semesterSchema,
  subjectSchema,
  updateSubject,
} from '../controllers/academicsController.js';
import { authenticate, authorizeRoles } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validateRequest.js';

const router = Router();

router.use(authenticate);

router.get('/structure', getAcademicStructure);

router.post('/departments', authorizeRoles('admin'), validateBody(departmentSchema), createDepartment);
router.post('/courses', authorizeRoles('admin'), validateBody(courseSchema), createCourse);
router.post('/semesters', authorizeRoles('admin'), validateBody(semesterSchema), createSemester);
router.post('/sections', authorizeRoles('admin'), validateBody(sectionSchema), createSection);
router.post('/subjects', authorizeRoles('admin'), validateBody(subjectSchema), createSubject);
router.patch('/subjects/:id', authorizeRoles('admin'), updateSubject);
router.delete('/subjects/:id', authorizeRoles('admin'), deleteSubject);

router.get('/enrollments', getEnrollments);
router.post(
  '/enrollments',
  authorizeRoles('admin'),
  validateBody(enrollmentSchema),
  createEnrollment
);
router.post(
  '/enrollments/bulk-section',
  authorizeRoles('admin'),
  validateBody(bulkEnrollmentSchema),
  bulkEnrollSection
);
router.delete('/enrollments/:id', authorizeRoles('admin'), removeEnrollment);

router.get(
  '/faculty-assignments',
  authorizeRoles('admin', 'faculty'),
  getFacultyAssignments
);
router.post(
  '/faculty-assignments',
  authorizeRoles('admin'),
  validateBody(facultyAssignmentSchema),
  createFacultyAssignment
);
router.delete('/faculty-assignments/:id', authorizeRoles('admin'), deleteFacultyAssignment);

export default router;
