import { z } from 'zod';
import { Announcement } from '../models/Announcement.js';
import { User } from '../models/User.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { createNotificationsForUsers } from '../services/notificationService.js';

export const announcementSchema = z.object({
  title: z.string().trim().min(3).max(180),
  body: z.string().trim().min(5).max(3000),
  scope: z.enum(['College', 'Department', 'Section']).default('College'),
  departmentId: z.string().trim().optional().nullable(),
  sectionId: z.string().trim().optional().nullable(),
  isImportant: z.boolean().optional().default(false),
  isPinned: z.boolean().optional().default(false),
  expiresAt: z.string().optional().nullable(),
});

export const listAnnouncements = asyncHandler(async (req, res) => {
  const { search, scope } = req.query;
  const now = new Date();
  const filter = {};

  if (req.user.role !== 'admin') {
    const deptId = req.user.department?._id || req.user.department;
    const secId = req.user.section?._id || req.user.section;

    const visibilityClauses = [{ scope: 'College' }];
    if (deptId) visibilityClauses.push({ scope: 'Department', department: deptId });
    if (secId) visibilityClauses.push({ scope: 'Section', section: secId });

    filter.$and = [
      { $or: visibilityClauses },
      { $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }] },
    ];
  }

  if (scope && scope !== 'All') {
    filter.scope = scope;
  }

  if (search) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$and = [...(filter.$and || []), { $or: [{ title: regex }, { body: regex }] }];
  }

  const announcements = await Announcement.find(filter)
    .populate('department', 'name code')
    .populate('section', 'name code')
    .populate('author', 'fullName role')
    .sort({ isPinned: -1, publishedAt: -1 })
    .lean();

  const userIdStr = String(req.user._id);
  const enriched = announcements.map((a) => ({
    ...a,
    isRead: (a.readBy || []).some((id) => String(id) === userIdStr),
  }));

  return res.status(200).json({ success: true, data: { announcements: enriched } });
});

export const createAnnouncement = asyncHandler(async (req, res) => {
  const { title, body, scope, departmentId, sectionId, isImportant, isPinned, expiresAt } =
    req.body;

  if (req.user.role === 'faculty' && scope === 'College') {
    throw new ApiError(403, 'Faculty announcements must target a department or section.');
  }

  const announcement = await Announcement.create({
    title,
    body,
    scope,
    department: scope === 'Department' ? departmentId || req.user.department?._id || null : null,
    section: scope === 'Section' ? sectionId || null : null,
    isImportant,
    isPinned: req.user.role === 'admin' ? isPinned : false,
    expiresAt: expiresAt ? new Date(expiresAt) : null,
    author: req.user._id,
    readBy: [req.user._id],
  });

  const userFilter = { status: 'active', _id: { $ne: req.user._id } };
  if (scope === 'Department' && announcement.department) {
    userFilter.department = announcement.department;
  } else if (scope === 'Section' && announcement.section) {
    userFilter.section = announcement.section;
  }

  const targets = await User.find(userFilter).select('_id').lean();
  await createNotificationsForUsers(
    targets.map((t) => t._id),
    {
      type: 'announcement',
      title: isImportant ? `Important notice: ${title}` : title,
      message: body.slice(0, 140),
      link: '/announcements',
      metadata: { announcementId: String(announcement._id) },
    }
  );

  await ActivityLog.create({
    actor: req.user._id,
    actorName: req.user.fullName,
    actorRole: req.user.role,
    action: 'announcement.created',
    entityType: 'Announcement',
    entityId: String(announcement._id),
    summary: `Published ${scope} announcement "${title}".`,
  });

  return res.status(201).json({
    success: true,
    message: 'Announcement published successfully.',
    data: { announcement },
  });
});

export const updateAnnouncement = asyncHandler(async (req, res) => {
  const announcement = await Announcement.findById(req.params.id);
  if (!announcement) throw new ApiError(404, 'Announcement not found.');

  if (req.user.role !== 'admin' && String(announcement.author) !== String(req.user._id)) {
    throw new ApiError(403, 'You can only edit your own announcements.');
  }

  const { title, body, isImportant, isPinned, expiresAt } = req.body;
  if (title !== undefined) announcement.title = title;
  if (body !== undefined) announcement.body = body;
  if (isImportant !== undefined) announcement.isImportant = isImportant;
  if (isPinned !== undefined && req.user.role === 'admin') announcement.isPinned = isPinned;
  if (expiresAt !== undefined) announcement.expiresAt = expiresAt ? new Date(expiresAt) : null;
  await announcement.save();

  return res.status(200).json({
    success: true,
    message: 'Announcement updated.',
    data: { announcement },
  });
});

export const deleteAnnouncement = asyncHandler(async (req, res) => {
  const announcement = await Announcement.findById(req.params.id);
  if (!announcement) throw new ApiError(404, 'Announcement not found.');

  if (req.user.role !== 'admin' && String(announcement.author) !== String(req.user._id)) {
    throw new ApiError(403, 'You can only delete your own announcements.');
  }

  await announcement.deleteOne();
  return res.status(200).json({ success: true, message: 'Announcement removed.' });
});

export const markAnnouncementRead = asyncHandler(async (req, res) => {
  await Announcement.findByIdAndUpdate(req.params.id, {
    $addToSet: { readBy: req.user._id },
  });
  return res.status(200).json({ success: true });
});
