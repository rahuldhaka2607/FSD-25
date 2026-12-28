import { z } from 'zod';
import { User } from '../models/User.js';
import { Enrollment } from '../models/Enrollment.js';
import { FacultyAssignment } from '../models/FacultyAssignment.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { deleteStoredFile, saveUploadedFile } from '../services/storageService.js';

export const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(80).optional(),
  phone: z.string().trim().max(25).optional(),
  bio: z.string().trim().max(300).optional(),
  designation: z.string().trim().max(80).optional(),
  notificationPreferences: z
    .object({
      assignments: z.boolean().optional(),
      attendance: z.boolean().optional(),
      announcements: z.boolean().optional(),
      events: z.boolean().optional(),
      timetable: z.boolean().optional(),
    })
    .optional(),
});

export const getProfile = asyncHandler(async (req, res) => {
  const user = req.user;
  let academicBindings = [];

  if (user.role === 'student') {
    academicBindings = await Enrollment.find({ student: user._id, status: 'enrolled' })
      .populate('subject', 'name code credits type')
      .populate('section', 'name code')
      .populate('semester', 'number label')
      .lean();
  } else if (user.role === 'faculty') {
    academicBindings = await FacultyAssignment.find({ faculty: user._id })
      .populate('subject', 'name code credits type')
      .populate('section', 'name code')
      .populate('semester', 'number label')
      .lean();
  }

  return res.status(200).json({
    success: true,
    data: {
      user: user.toSafeJSON(),
      academicBindings,
    },
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const updates = {};
  if (req.body.fullName !== undefined) updates.fullName = req.body.fullName;
  if (req.body.phone !== undefined) updates.phone = req.body.phone;
  if (req.body.bio !== undefined) updates.bio = req.body.bio;
  if (req.body.designation !== undefined && req.user.role === 'faculty') {
    updates.designation = req.body.designation;
  }
  if (req.body.notificationPreferences) {
    updates.notificationPreferences = {
      ...(req.user.notificationPreferences?.toObject?.() || req.user.notificationPreferences || {}),
      ...req.body.notificationPreferences,
    };
  }

  const updated = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  })
    .populate('department', 'name code')
    .populate('course', 'name code')
    .populate('semester', 'number label academicYear')
    .populate('section', 'name code');

  return res.status(200).json({
    success: true,
    message: 'Your changes have been saved.',
    data: {
      user: updated.toSafeJSON(),
    },
  });
});

export const updateAvatar = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please select an image file to upload.');
  }

  const previousFileId = req.user.avatarFileId;
  const uploaded = await saveUploadedFile({
    buffer: req.file.buffer,
    originalname: req.file.originalname,
    mimetype: req.file.mimetype,
    size: req.file.size,
    folder: 'avatars',
  });

  const updated = await User.findByIdAndUpdate(
    req.user._id,
    {
      avatarUrl: uploaded.url,
      avatarFileId: uploaded.fileId,
    },
    { new: true }
  )
    .populate('department', 'name code')
    .populate('course', 'name code')
    .populate('semester', 'number label academicYear')
    .populate('section', 'name code');

  if (previousFileId) {
    await deleteStoredFile({
      storage: previousFileId.startsWith('campusplus/') ? 'cloudinary' : 'gridfs',
      fileId: previousFileId,
    });
  }

  return res.status(200).json({
    success: true,
    message: 'Profile picture updated successfully.',
    data: {
      user: updated.toSafeJSON(),
    },
  });
});
