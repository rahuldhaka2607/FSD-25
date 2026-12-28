import path from 'node:path';
import { z } from 'zod';
import { Resource } from '../models/Resource.js';
import { Bookmark } from '../models/Bookmark.js';
import { Enrollment } from '../models/Enrollment.js';
import { FacultyAssignment } from '../models/FacultyAssignment.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { deleteStoredFile, saveUploadedFile } from '../services/storageService.js';
import { createNotificationsForUsers } from '../services/notificationService.js';

const CATEGORIES = [
  'Notes',
  'Practical Manual',
  'Previous Year Paper',
  'Presentation',
  'Reference Link',
];

export const resourceSchema = z.object({
  title: z.string().trim().min(2).max(180),
  description: z.string().trim().max(1000).optional().default(''),
  category: z.enum(CATEGORIES),
  subjectId: z.string().trim().min(1),
  semesterId: z.string().trim().min(1),
  sectionId: z.string().trim().optional().nullable(),
  externalUrl: z.string().trim().optional().default(''),
});

export const listResources = asyncHandler(async (req, res) => {
  const { subjectId, semesterId, category, search, sort = 'newest' } = req.query;
  const filter = {};

  if (subjectId) filter.subject = subjectId;
  if (semesterId) filter.semester = semesterId;
  if (category && category !== 'All') filter.category = category;

  if (req.user.role === 'student' && req.user.section) {
    const userSectionId = req.user.section._id || req.user.section;
    filter.$or = [{ section: null }, { section: userSectionId }];
  }

  if (search) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$and = [...(filter.$and || []), { $or: [{ title: regex }, { description: regex }] }];
  }

  const sortMap = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    popular: { downloadCount: -1, createdAt: -1 },
    title: { title: 1 },
  };

  const [resources, bookmarks] = await Promise.all([
    Resource.find(filter)
      .populate('subject', 'name code')
      .populate('semester', 'number label')
      .populate('section', 'name code')
      .populate('uploadedBy', 'fullName role')
      .sort(sortMap[sort] || sortMap.newest)
      .lean(),
    Bookmark.find({ user: req.user._id }).select('resource').lean(),
  ]);

  const bookmarkedIds = new Set(bookmarks.map((b) => String(b.resource)));
  const enriched = resources.map((r) => ({
    ...r,
    isBookmarked: bookmarkedIds.has(String(r._id)),
  }));

  return res.status(200).json({ success: true, data: { resources: enriched } });
});

export const createResource = asyncHandler(async (req, res) => {
  const parsed = resourceSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new ApiError(400, parsed.error.issues[0]?.message || 'Invalid resource details.');
  }

  const { title, description, category, subjectId, semesterId, sectionId, externalUrl } =
    parsed.data;

  if (req.user.role === 'faculty') {
    const query = { faculty: req.user._id, subject: subjectId };
    if (sectionId) query.section = sectionId;
    const assigned = await FacultyAssignment.findOne(query).lean();
    if (!assigned) {
      throw new ApiError(403, 'You are not assigned to this subject.');
    }
  }

  if (!req.file && !externalUrl) {
    throw new ApiError(400, 'Please upload a study file or provide a reference link.');
  }

  let fileMeta = {
    storage: 'external',
    filename: '',
    fileType: 'LINK',
    mimeType: 'text/uri-list',
    fileSize: 0,
    fileUrl: '',
    fileId: '',
  };

  if (req.file) {
    const saved = await saveUploadedFile({
      buffer: req.file.buffer,
      originalname: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size,
      folder: 'resources',
    });
    const ext = path.extname(req.file.originalname || '').replace('.', '').toUpperCase() || 'FILE';
    fileMeta = {
      storage: saved.storage,
      filename: saved.filename,
      fileType: ext,
      mimeType: saved.mimeType,
      fileSize: saved.size,
      fileUrl: saved.url,
      fileId: saved.fileId,
    };
  }

  const resource = await Resource.create({
    title,
    description,
    category,
    subject: subjectId,
    semester: semesterId,
    section: sectionId || null,
    uploadedBy: req.user._id,
    ...fileMeta,
    externalUrl: externalUrl || '',
  });

  const enrollQuery = { subject: subjectId, status: 'enrolled' };
  if (sectionId) enrollQuery.section = sectionId;
  const enrollments = await Enrollment.find(enrollQuery).select('student').lean();

  await createNotificationsForUsers(
    enrollments.map((e) => e.student),
    {
      type: 'resource',
      title: `New study material: ${title}`,
      message: `${category} added to your study library.`,
      link: '/resources',
      metadata: { resourceId: String(resource._id) },
    }
  );

  await ActivityLog.create({
    actor: req.user._id,
    actorName: req.user.fullName,
    actorRole: req.user.role,
    action: 'resource.created',
    entityType: 'Resource',
    entityId: String(resource._id),
    summary: `Uploaded study resource "${title}" (${category}).`,
  });

  const populated = await Resource.findById(resource._id)
    .populate('subject', 'name code')
    .populate('semester', 'number label')
    .populate('section', 'name code')
    .populate('uploadedBy', 'fullName role');

  return res.status(201).json({
    success: true,
    message: 'Study resource added successfully.',
    data: { resource: populated },
  });
});

export const updateResource = asyncHandler(async (req, res) => {
  const resource = await Resource.findById(req.params.id);
  if (!resource) throw new ApiError(404, 'Study resource not found.');

  if (req.user.role !== 'admin' && String(resource.uploadedBy) !== String(req.user._id)) {
    throw new ApiError(403, 'You can only update resources you uploaded.');
  }

  const { title, description, category, sectionId, externalUrl } = req.body;
  if (title !== undefined) resource.title = title;
  if (description !== undefined) resource.description = description;
  if (category !== undefined && CATEGORIES.includes(category)) resource.category = category;
  if (sectionId !== undefined) resource.section = sectionId || null;
  if (externalUrl !== undefined) resource.externalUrl = externalUrl;

  await resource.save();
  return res.status(200).json({
    success: true,
    message: 'Resource details updated.',
    data: { resource },
  });
});

export const deleteResource = asyncHandler(async (req, res) => {
  const resource = await Resource.findById(req.params.id);
  if (!resource) throw new ApiError(404, 'Study resource not found.');

  if (req.user.role !== 'admin' && String(resource.uploadedBy) !== String(req.user._id)) {
    throw new ApiError(403, 'You can only delete resources you uploaded.');
  }

  if (resource.fileId && resource.storage !== 'external') {
    await deleteStoredFile({ storage: resource.storage, fileId: resource.fileId });
  }
  await Bookmark.deleteMany({ resource: resource._id });
  await resource.deleteOne();

  return res.status(200).json({
    success: true,
    message: 'Study resource deleted.',
  });
});

export const recordResourceDownload = asyncHandler(async (req, res) => {
  const resource = await Resource.findByIdAndUpdate(
    req.params.id,
    { $inc: { downloadCount: 1 } },
    { new: true }
  );
  if (!resource) throw new ApiError(404, 'Resource not found.');
  return res.status(200).json({
    success: true,
    data: {
      downloadUrl: resource.fileUrl ? `${resource.fileUrl}?download=1` : resource.externalUrl,
      downloadCount: resource.downloadCount,
    },
  });
});

export const toggleBookmark = asyncHandler(async (req, res) => {
  const resource = await Resource.findById(req.params.id);
  if (!resource) throw new ApiError(404, 'Study resource not found.');

  const existing = await Bookmark.findOne({
    user: req.user._id,
    resource: resource._id,
  });

  if (existing) {
    await existing.deleteOne();
    return res.status(200).json({
      success: true,
      bookmarked: false,
      message: 'Removed from bookmarks.',
    });
  }

  await Bookmark.create({ user: req.user._id, resource: resource._id });
  return res.status(201).json({
    success: true,
    bookmarked: true,
    message: 'Saved to bookmarks.',
  });
});

export const getMyBookmarks = asyncHandler(async (req, res) => {
  const bookmarks = await Bookmark.find({ user: req.user._id })
    .populate({
      path: 'resource',
      populate: [
        { path: 'subject', select: 'name code' },
        { path: 'semester', select: 'number label' },
        { path: 'uploadedBy', select: 'fullName' },
      ],
    })
    .sort({ createdAt: -1 })
    .lean();

  const items = bookmarks
    .filter((b) => b.resource)
    .map((b) => ({
      ...b.resource,
      bookmarkedAt: b.createdAt,
      isBookmarked: true,
    }));

  return res.status(200).json({ success: true, data: { bookmarks: items } });
});
