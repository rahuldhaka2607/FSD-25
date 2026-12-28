import { Router } from 'express';
import { registerUser } from '../controllers/authController.js';
import { validateBody } from '../middleware/validateRequest.js';
import { registerSchema } from '../validators/authValidators.js';

const router = Router();

router.post('/register', validateBody(registerSchema), registerUser);

export default router;
