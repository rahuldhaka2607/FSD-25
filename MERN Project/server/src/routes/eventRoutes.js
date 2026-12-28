import { Router } from 'express';
import {
  cancelEventRegistration,
  createEvent,
  deleteEvent,
  eventSchema,
  getEventParticipants,
  getMyRegistrations,
  listEvents,
  registerForEvent,
  updateEvent,
} from '../controllers/eventController.js';
import { authenticate, authorizeRoles } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validateRequest.js';

const router = Router();

router.use(authenticate);

router.get('/', listEvents);
router.get('/my-registrations', getMyRegistrations);
router.post('/', authorizeRoles('admin'), validateBody(eventSchema), createEvent);
router.patch('/:id', authorizeRoles('admin'), validateBody(eventSchema), updateEvent);
router.delete('/:id', authorizeRoles('admin'), deleteEvent);
router.post('/:id/register', registerForEvent);
router.post('/:id/cancel', cancelEventRegistration);
router.get('/:id/participants', authorizeRoles('admin', 'faculty'), getEventParticipants);

export default router;
