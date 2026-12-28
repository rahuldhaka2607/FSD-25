import { z } from 'zod';

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters.').max(80),
  email: z.string().trim().email('Please enter a valid email address.').toLowerCase(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters.')
    .max(72, 'Password cannot exceed 72 characters.'),
  role: z.enum(['student', 'faculty']).optional().default('student'),
  studentId: z.string().trim().max(40).optional(),
  employeeId: z.string().trim().max(40).optional(),
  departmentId: z.string().trim().optional(),
  semesterId: z.string().trim().optional(),
  sectionId: z.string().trim().optional(),
  designation: z.string().trim().max(80).optional(),
  rememberMe: z.boolean().optional().default(true),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.').toLowerCase(),
  password: z.string().min(1, 'Password is required.'),
  rememberMe: z.boolean().optional().default(true),
});

export const demoLoginSchema = z.object({
  role: z.enum(['student', 'faculty', 'admin']),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.').toLowerCase(),
});

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(16, 'Invalid or missing reset token.'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters.')
    .max(72, 'Password cannot exceed 72 characters.'),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required.'),
  newPassword: z
    .string()
    .min(8, 'New password must be at least 8 characters.')
    .max(72, 'Password cannot exceed 72 characters.'),
});
