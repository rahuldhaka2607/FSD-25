import { User } from '../models/User.js';
import { SystemSettings } from '../models/SystemSettings.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  clearAuthCookie,
  createResetToken,
  hashResetToken,
  setAuthCookie,
  signAuthToken,
} from '../services/tokenService.js';
import { env } from '../config/env.js';

const DEMO_EMAILS = {
  student: 'student.demo@campusplus.edu',
  faculty: 'faculty.demo@campusplus.edu',
  admin: 'admin.demo@campusplus.edu',
};

async function loadPopulatedUser(userId) {
  return User.findById(userId)
    .populate('department', 'name code')
    .populate('course', 'name code')
    .populate('semester', 'number label academicYear')
    .populate('section', 'name code');
}

export const registerUser = asyncHandler(async (req, res) => {
  if (req.body.role === 'admin') {
    throw new ApiError(403, 'Administrator accounts cannot be created via self-registration.');
  }

  const settings = await SystemSettings.findOne({ key: 'default' }).lean();
  if (req.body.role === 'student' && settings && settings.allowStudentRegistration === false) {
    throw new ApiError(403, 'Student self-registration is currently disabled by your administrator.');
  }

  const existing = await User.findOne({ email: req.body.email });
  if (existing) {
    throw new ApiError(409, 'An account with this email address already exists.');
  }

  const role = req.body.role === 'faculty' ? 'faculty' : 'student';
  const requiresApproval = role === 'faculty' && (settings?.requireFacultyApproval ?? true);
  const passwordHash = await User.hashPassword(req.body.password);

  const generatedStudentId =
    role === 'student' && !req.body.studentId
      ? `CP${new Date().getFullYear()}${Math.floor(1000 + Math.random() * 9000)}`
      : req.body.studentId;

  const user = await User.create({
    fullName: req.body.fullName,
    email: req.body.email,
    passwordHash,
    role,
    status: requiresApproval ? 'pending' : 'active',
    studentId: role === 'student' ? generatedStudentId : undefined,
    employeeId: role === 'faculty' ? req.body.employeeId || undefined : undefined,
    department: req.body.departmentId || null,
    semester: req.body.semesterId || null,
    section: req.body.sectionId || null,
    designation: req.body.designation || '',
    lastLoginAt: requiresApproval ? null : new Date(),
  });

  await ActivityLog.create({
    actor: user._id,
    actorName: user.fullName,
    actorRole: user.role,
    action: 'user.registered',
    entityType: 'User',
    entityId: String(user._id),
    summary:
      role === 'faculty'
        ? `${user.fullName} requested a faculty account (pending admin approval).`
        : `${user.fullName} registered as a student.`,
  });

  if (requiresApproval) {
    return res.status(201).json({
      success: true,
      pendingApproval: true,
      message:
        'Your faculty registration has been submitted and is awaiting administrator approval.',
      data: {
        user: user.toSafeJSON(),
      },
    });
  }

  const token = signAuthToken(user, req.body.rememberMe);
  setAuthCookie(res, token, req.body.rememberMe);

  return res.status(201).json({
    success: true,
    message: 'Welcome to CampusPlus. Your account is ready.',
    data: {
      token,
      user: user.toSafeJSON(),
    },
  });
});

export const loginUser = asyncHandler(async (req, res) => {
  const { email, password, rememberMe } = req.body;
  const user = await User.findOne({ email }).select('+passwordHash');

  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email address or password.');
  }

  if (user.status === 'pending') {
    throw new ApiError(403, 'Your faculty account is still awaiting administrator approval.');
  }

  if (user.status === 'deactivated') {
    throw new ApiError(403, 'This account has been deactivated. Contact an administrator.');
  }

  user.lastLoginAt = new Date();
  await user.save();

  const populated = await loadPopulatedUser(user._id);
  const token = signAuthToken(populated, rememberMe);
  setAuthCookie(res, token, rememberMe);

  return res.status(200).json({
    success: true,
    message: `Welcome back, ${populated.fullName.split(' ')[0]}.`,
    data: {
      token,
      user: populated.toSafeJSON(),
    },
  });
});

export const demoLogin = asyncHandler(async (req, res) => {
  const { role } = req.body;
  const demoEmail = DEMO_EMAILS[role];
  if (!demoEmail) {
    throw new ApiError(400, 'Invalid demonstration role selected.');
  }

  const user = await User.findOne({ email: demoEmail, isDemo: true });
  if (!user) {
    throw new ApiError(
      404,
      'Demonstration accounts are not seeded yet. Please run the seed script.'
    );
  }

  if (user.status !== 'active') {
    throw new ApiError(403, 'This demonstration account is currently unavailable.');
  }

  user.lastLoginAt = new Date();
  await user.save();

  const populated = await loadPopulatedUser(user._id);
  const token = signAuthToken(populated, true);
  setAuthCookie(res, token, true);

  return res.status(200).json({
    success: true,
    message: `Signed in to ${role} demo workspace.`,
    data: {
      token,
      user: populated.toSafeJSON(),
    },
  });
});

export const getCurrentUser = asyncHandler(async (req, res) => {
  return res.status(200).json({
    success: true,
    data: {
      user: req.user.toSafeJSON(),
    },
  });
});

export const logoutUser = asyncHandler(async (req, res) => {
  if (req.user) {
    await User.findByIdAndUpdate(req.user._id, { $inc: { tokenVersion: 1 } });
  }
  clearAuthCookie(res);
  return res.status(200).json({
    success: true,
    message: 'You have been signed out safely.',
  });
});

export const deactivateOwnAccount = asyncHandler(async (req, res) => {
  if (req.user.isDemo) {
    throw new ApiError(403, 'Demonstration accounts cannot be deactivated.');
  }

  await User.findByIdAndUpdate(req.user._id, {
    status: 'deactivated',
    $inc: { tokenVersion: 1 },
  });

  await ActivityLog.create({
    actor: req.user._id,
    actorName: req.user.fullName,
    actorRole: req.user.role,
    action: 'user.deactivated_self',
    entityType: 'User',
    entityId: String(req.user._id),
    summary: `${req.user.fullName} deactivated their account.`,
  });

  clearAuthCookie(res);
  return res.status(200).json({
    success: true,
    message: 'Your account has been deactivated.',
  });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email }).select(
    '+resetTokenHash +resetTokenExpiresAt'
  );

  let previewResetToken = null;

  if (user && !user.isDemo && user.status === 'active') {
    const { rawToken, tokenHash } = createResetToken();
    user.resetTokenHash = tokenHash;
    user.resetTokenExpiresAt = new Date(Date.now() + 30 * 60 * 1000);
    await user.save();

    if (!env.isProduction) {
      previewResetToken = rawToken;
    }
  }

  return res.status(200).json({
    success: true,
    message:
      'If an active account exists with that email, password recovery instructions have been prepared.',
    ...(previewResetToken ? { previewResetToken } : {}),
  });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const tokenHash = hashResetToken(req.body.token);
  const user = await User.findOne({
    resetTokenHash: tokenHash,
    resetTokenExpiresAt: { $gt: new Date() },
  }).select('+passwordHash +resetTokenHash +resetTokenExpiresAt');

  if (!user) {
    throw new ApiError(400, 'This password reset link is invalid or has expired.');
  }

  user.passwordHash = await User.hashPassword(req.body.password);
  user.resetTokenHash = null;
  user.resetTokenExpiresAt = null;
  user.tokenVersion = (user.tokenVersion || 0) + 1;
  await user.save();

  await ActivityLog.create({
    actor: user._id,
    actorName: user.fullName,
    actorRole: user.role,
    action: 'user.password_reset',
    entityType: 'User',
    entityId: String(user._id),
    summary: `${user.fullName} completed password recovery.`,
  });

  return res.status(200).json({
    success: true,
    message: 'Your password has been updated. Please sign in with your new password.',
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  if (req.user.isDemo) {
    throw new ApiError(403, 'Passwords for demonstration accounts cannot be changed.');
  }

  const user = await User.findById(req.user._id).select('+passwordHash');
  const matches = await user.comparePassword(req.body.currentPassword);
  if (!matches) {
    throw new ApiError(400, 'Your current password is incorrect.');
  }

  user.passwordHash = await User.hashPassword(req.body.newPassword);
  user.tokenVersion = (user.tokenVersion || 0) + 1;
  await user.save();

  const freshToken = signAuthToken(user, true);
  setAuthCookie(res, freshToken, true);

  return res.status(200).json({
    success: true,
    message: 'Your password has been changed successfully.',
    data: { token: freshToken },
  });
});
