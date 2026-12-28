import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import {
  changePassword,
  deactivateOwnAccount,
  demoLogin,
  forgotPassword,
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
  resetPassword,
} from '../controllers/authController.js';
import { authenticate, authenticatePopulated } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validateRequest.js';
import {
  changePasswordSchema,
  demoLoginSchema,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from '../validators/authValidators.js';
import { env } from '../config/env.js';

const router = Router();

const authLimiter = env.isTest
  ? (_req, _res, next) => next()
  : rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 60,
      standardHeaders: true,
      legacyHeaders: false,
      message: {
        success: false,
        message: 'Too many authentication attempts. Please wait a few minutes and try again.',
      },
    });

router.post('/register', authLimiter, validateBody(registerSchema), registerUser);
router.post('/login', authLimiter, validateBody(loginSchema), loginUser);
router.post('/demo', authLimiter, validateBody(demoLoginSchema), demoLogin);
router.post('/forgot-password', authLimiter, validateBody(forgotPasswordSchema), forgotPassword);
router.post('/reset-password', authLimiter, validateBody(resetPasswordSchema), resetPassword);

router.get('/me', authenticatePopulated, getCurrentUser);
router.post('/logout', authenticate, logoutUser);
router.post('/change-password', authenticate, validateBody(changePasswordSchema), changePassword);
router.post('/deactivate', authenticate, deactivateOwnAccount);

export default router;
