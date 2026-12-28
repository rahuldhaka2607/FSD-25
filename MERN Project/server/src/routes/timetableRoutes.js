import { Router } from 'express';
import {
  createTimetableSlot,
  deleteTimetableSlot,
  getTimetable,
  timetableSlotSchema,
  updateTimetableSlot,
} from '../controllers/timetableController.js';
import { authenticate, authorizeRoles } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validateRequest.js';

const router = Router();

router.use(authenticate);

router.get('/', getTimetable);
router.post('/', authorizeRoles('admin'), validateBody(timetableSlotSchema), createTimetableSlot);
router.patch('/:id', authorizeRoles('admin'), validateBody(timetableSlotSchema), updateTimetableSlot);
router.delete('/:id', authorizeRoles('admin'), deleteTimetableSlot);

export default router;
