import { User } from '../models/User.js';
import { SystemSettings } from '../models/SystemSettings.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { setAuthCookie, signAuthToken } from '../services/tokenService.js';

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
