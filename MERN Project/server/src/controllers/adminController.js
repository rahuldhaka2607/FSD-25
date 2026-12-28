import { z } from 'zod';
import { User } from '../models/User.js';
import { Subject } from '../models/Subject.js';
import { Event } from '../models/Event.js';
import { AttendanceRecord } from '../models/AttendanceRecord.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { SystemSettings } from '../models/SystemSettings.js';
import { Enrollment } from '../models/Enrollment.js';
import { Submission } from '../models/Submission.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { blockDemoAdminOnRealUsers } from '../middleware/authMiddleware.js';

export const adminCreateUserSchema = z.object({
  fullName: z.string().trim().min(2).max(80),
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(8).max(72),
  role: z.enum(['student', 'faculty', 'admin']).default('student'),
  studentId: z.string().trim().optional(),
  employeeId: z.string().trim().optional(),
  departmentId: z.string().trim().optional().nullable(),
  semesterId: z.string().trim().optional().nullable(),
  sectionId: z.string().trim().optional().nullable(),
  designation: z.string().trim().optional(),
});

export const adminSettingsSchema = z.object({
  campusName: z.string().trim().min(2).max(160).optional(),
  attendanceTargetPercent: z.coerce.number().min(50).max(95).optional(),
  campusTimezone: z.string().trim().min(2).max(60).optional(),
  currentAcademicYear: z.string().trim().min(4).max(20).optional(),
  currentSemesterLabel: z.string().trim().min(2).max(60).optional(),
  allowStudentRegistration: z.boolean().optional(),
  requireFacultyApproval: z.boolean().optional(),
});

export const getAdminOverview = asyncHandler(async (_req, res) => {
  const [
    totalStudents,
    totalFaculty,
    pendingFaculty,
    activeSubjects,
    activeEvents,
    totalAttendance,
    presentAttendance,
    recentLogs,
  ] = await Promise.all([
    User.countDocuments({ role: 'student', status: 'active' }),
    User.countDocuments({ role: 'faculty', status: 'active' }),
    User.countDocuments({ role: 'faculty', status: 'pending' }),
    Subject.countDocuments({ isActive: true }),
    Event.countDocuments({ status: 'Upcoming' }),
    AttendanceRecord.countDocuments(),
    AttendanceRecord.countDocuments({ status: 'Present' }),
    ActivityLog.find().sort({ createdAt: -1 }).limit(12).lean(),
  ]);

  const overallAttendance = totalAttendance
    ? Number(((presentAttendance / totalAttendance) * 100).toFixed(1))
    : 0;

  return res.status(200).json({
    success: true,
    data: {
      metrics: {
        totalStudents,
        totalFaculty,
        pendingFaculty,
        activeSubjects,
        activeEvents,
        overallAttendance,
      },
      recentLogs,
    },
  });
});

export const listAdminUsers = asyncHandler(async (req, res) => {
  const { role, status, search, page = 1, limit = 15, sort = 'newest' } = req.query;
  const filter = {};

  if (role && role !== 'all') filter.role = role;
  if (status && status !== 'all') filter.status = status;
  if (search) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [
      { fullName: regex },
      { email: regex },
      { studentId: regex },
      { employeeId: regex },
    ];
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const pageSize = Math.min(50, Math.max(1, Number(limit) || 15));
  const sortMap = {
    newest: { createdAt: -1 },
    name: { fullName: 1 },
    role: { role: 1, fullName: 1 },
  };

  const [users, total] = await Promise.all([
    User.find(filter)
      .populate('department', 'name code')
      .populate('semester', 'number label')
      .populate('section', 'name code')
      .sort(sortMap[sort] || sortMap.newest)
      .skip((pageNum - 1) * pageSize)
      .limit(pageSize)
      .lean(),
    User.countDocuments(filter),
  ]);

  return res.status(200).json({
    success: true,
    data: {
      users,
      pagination: {
        page: pageNum,
        limit: pageSize,
        total,
        totalPages: Math.max(1, Math.ceil(total / pageSize)),
      },
    },
  });
});

export const adminCreateUser = asyncHandler(async (req, res) => {
  if (req.user.isDemo && req.body.role === 'admin') {
    throw new ApiError(403, 'Demo administrators cannot provision production admin accounts.');
  }

  const exists = await User.findOne({ email: req.body.email });
  if (exists) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const passwordHash = await User.hashPassword(req.body.password);
  const user = await User.create({
    fullName: req.body.fullName,
    email: req.body.email,
    passwordHash,
    role: req.body.role,
    status: 'active',
    isDemo: Boolean(req.user.isDemo),
    studentId: req.body.role === 'student' ? req.body.studentId || undefined : undefined,
    employeeId: req.body.role !== 'student' ? req.body.employeeId || undefined : undefined,
    department: req.body.departmentId || null,
    semester: req.body.semesterId || null,
    section: req.body.sectionId || null,
    designation: req.body.designation || '',
  });

  await ActivityLog.create({
    actor: req.user._id,
    actorName: req.user.fullName,
    actorRole: req.user.role,
    action: 'admin.user_created',
    entityType: 'User',
    entityId: String(user._id),
    summary: `Created ${user.role} account for ${user.fullName}.`,
  });

  return res.status(201).json({
    success: true,
    message: 'User account created successfully.',
    data: { user: user.toSafeJSON() },
  });
});

export const adminUpdateUserStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['active', 'pending', 'deactivated'].includes(status)) {
    throw new ApiError(400, 'Invalid account status.');
  }

  const target = await User.findById(req.params.id);
  if (!target) throw new ApiError(404, 'User not found.');

  blockDemoAdminOnRealUsers(target)(req.user);

  if (String(target._id) === String(req.user._id) && status !== 'active') {
    throw new ApiError(400, 'You cannot deactivate your own active session from here.');
  }

  target.status = status;
  if (status === 'deactivated') {
    target.tokenVersion = (target.tokenVersion || 0) + 1;
  }
  await target.save();

  await ActivityLog.create({
    actor: req.user._id,
    actorName: req.user.fullName,
    actorRole: req.user.role,
    action: `admin.user_${status}`,
    entityType: 'User',
    entityId: String(target._id),
    summary: `Set ${target.fullName} (${target.role}) status to ${status}.`,
  });

  return res.status(200).json({
    success: true,
    message: `Account status updated to ${status}.`,
    data: { user: target.toSafeJSON() },
  });
});

export const adminUpdateUser = asyncHandler(async (req, res) => {
  const target = await User.findById(req.params.id);
  if (!target) throw new ApiError(404, 'User not found.');

  blockDemoAdminOnRealUsers(target)(req.user);

  const { fullName, departmentId, semesterId, sectionId, designation } = req.body;
  if (fullName !== undefined) target.fullName = fullName;
  if (departmentId !== undefined) target.department = departmentId || null;
  if (semesterId !== undefined) target.semester = semesterId || null;
  if (sectionId !== undefined) target.section = sectionId || null;
  if (designation !== undefined) target.designation = designation;
  await target.save();

  return res.status(200).json({
    success: true,
    message: 'User details updated.',
    data: { user: target.toSafeJSON() },
  });
});

export const getActivityLogs = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, search } = req.query;
  const filter = {};
  if (search) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ summary: regex }, { actorName: regex }, { action: regex }];
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const pageSize = Math.min(50, Math.max(1, Number(limit) || 20));

  const [logs, total] = await Promise.all([
    ActivityLog.find(filter)
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * pageSize)
      .limit(pageSize)
      .lean(),
    ActivityLog.countDocuments(filter),
  ]);

  return res.status(200).json({
    success: true,
    data: {
      logs,
      pagination: {
        page: pageNum,
        limit: pageSize,
        total,
        totalPages: Math.max(1, Math.ceil(total / pageSize)),
      },
    },
  });
});

export const getAdminReportsSummary = asyncHandler(async (_req, res) => {
  const [enrollmentsBySubject, submissionsByStatus] = await Promise.all([
    Enrollment.aggregate([
      { $match: { status: 'enrolled' } },
      { $group: { _id: '$subject', enrolledCount: { $sum: 1 } } },
      {
        $lookup: {
          from: 'subjects',
          localField: '_id',
          foreignField: '_id',
          as: 'subject',
        },
      },
      { $unwind: '$subject' },
      {
        $project: {
          _id: 0,
          subjectId: '$subject._id',
          subjectName: '$subject.name',
          subjectCode: '$subject.code',
          enrolledCount: 1,
        },
      },
    ]),
    Submission.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
  ]);

  return res.status(200).json({
    success: true,
    data: {
      enrollmentsBySubject,
      submissionsByStatus,
    },
  });
});

export const getSystemSettings = asyncHandler(async (_req, res) => {
  let settings = await SystemSettings.findOne({ key: 'default' }).lean();
  if (!settings) {
    settings = await SystemSettings.create({ key: 'default' });
  }
  return res.status(200).json({ success: true, data: { settings } });
});

export const updateSystemSettings = asyncHandler(async (req, res) => {
  if (req.user.isDemo) {
    throw new ApiError(
      403,
      'Demonstration administrators can review system preferences but cannot modify production settings.'
    );
  }

  const settings = await SystemSettings.findOneAndUpdate(
    { key: 'default' },
    { $set: req.body },
    { upsert: true, new: true, runValidators: true }
  );

  await ActivityLog.create({
    actor: req.user._id,
    actorName: req.user.fullName,
    actorRole: req.user.role,
    action: 'settings.updated',
    entityType: 'SystemSettings',
    entityId: String(settings._id),
    summary: 'Updated CampusPlus system preferences.',
  });

  return res.status(200).json({
    success: true,
    message: 'System preferences saved.',
    data: { settings },
  });
});
