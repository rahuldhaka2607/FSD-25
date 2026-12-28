import { z } from 'zod';
import { Assignment } from '../models/Assignment.js';
import { Submission } from '../models/Submission.js';
import { Enrollment } from '../models/Enrollment.js';
import { FacultyAssignment } from '../models/FacultyAssignment.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { deleteStoredFile, saveUploadedFile } from '../services/storageService.js';
import { createNotificationsForUsers } from '../services/notificationService.js';

export const createAssignmentSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters.').max(160),
  instructions: z.string().trim().min(5, 'Instructions are required.').max(4000),
  subjectId: z.string().trim().min(1),
  sectionId: z.string().trim().min(1),
  semesterId: z.string().trim().min(1),
  maxMarks: z.coerce.number().min(1).max(200).default(20),
  dueDate: z.string().min(1, 'Due date is required.'),
  allowResubmission: z
    .union([z.boolean(), z.string()])
    .optional()
    .transform((v) => v !== false && v !== 'false'),
});

export const gradeSubmissionSchema = z.object({
  marksAwarded: z.coerce.number().min(0),
  feedback: z.string().trim().max(2000).optional().default(''),
});

function computeStudentStatus(assignment, submission) {
  if (submission) {
    return submission.status;
  }
  return new Date() > new Date(assignment.dueDate) ? 'Overdue' : 'Pending';
}

export const listAssignments = asyncHandler(async (req, res) => {
  const { subjectId, status: statusFilter } = req.query;
  const filter = { isPublished: true };
  if (subjectId) filter.subject = subjectId;

  if (req.user.role === 'student') {
    const enrollments = await Enrollment.find({
      student: req.user._id,
      status: 'enrolled',
    }).lean();
    if (!enrollments.length && !req.user.section) {
      return res.status(200).json({ success: true, data: { assignments: [] } });
    }
    if (enrollments.length) {
      filter.$or = enrollments.map((e) => ({ subject: e.subject, section: e.section }));
    } else if (req.user.section) {
      filter.section = req.user.section._id || req.user.section;
    }
  } else if (req.user.role === 'faculty') {
    filter.faculty = req.user._id;
  }

  const assignments = await Assignment.find(filter)
    .populate('subject', 'name code')
    .populate('section', 'name code')
    .populate('semester', 'number label')
    .populate('faculty', 'fullName email')
    .sort({ dueDate: 1, createdAt: -1 })
    .lean();

  if (req.user.role === 'student') {
    const assignmentIds = assignments.map((a) => a._id);
    const submissions = await Submission.find({
      assignment: { $in: assignmentIds },
      student: req.user._id,
    }).lean();

    const subMap = new Map(submissions.map((s) => [String(s.assignment), s]));
    const enriched = assignments
      .map((a) => {
        const sub = subMap.get(String(a._id)) || null;
        const computedStatus = computeStudentStatus(a, sub);
        return {
          ...a,
          submission: sub,
          computedStatus,
        };
      })
      .filter((a) => !statusFilter || statusFilter === 'All' || a.computedStatus === statusFilter);

    return res.status(200).json({ success: true, data: { assignments: enriched } });
  }

  const assignmentIds = assignments.map((a) => a._id);
  const submissions = await Submission.find({ assignment: { $in: assignmentIds } })
    .select('assignment status')
    .lean();

  const countsMap = new Map();
  for (const s of submissions) {
    const key = String(s.assignment);
    if (!countsMap.has(key)) countsMap.set(key, { total: 0, graded: 0 });
    const entry = countsMap.get(key);
    entry.total += 1;
    if (s.status === 'Graded') entry.graded += 1;
  }

  const withCounts = assignments.map((a) => {
    const c = countsMap.get(String(a._id)) || { total: 0, graded: 0 };
    return {
      ...a,
      submissionCount: c.total,
      gradedCount: c.graded,
    };
  });

  return res.status(200).json({ success: true, data: { assignments: withCounts } });
});

export const createAssignment = asyncHandler(async (req, res) => {
  const parsed = createAssignmentSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new ApiError(400, parsed.error.issues[0]?.message || 'Invalid assignment data.');
  }

  const { title, instructions, subjectId, sectionId, semesterId, maxMarks, dueDate, allowResubmission } =
    parsed.data;

  if (req.user.role === 'faculty') {
    const assigned = await FacultyAssignment.findOne({
      faculty: req.user._id,
      subject: subjectId,
      section: sectionId,
    }).lean();
    if (!assigned) {
      throw new ApiError(403, 'You are not assigned to this subject and section.');
    }
  }

  let attachment = null;
  if (req.file) {
    attachment = await saveUploadedFile({
      buffer: req.file.buffer,
      originalname: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size,
      folder: 'assignments',
    });
  }

  const assignment = await Assignment.create({
    title,
    instructions,
    subject: subjectId,
    section: sectionId,
    semester: semesterId,
    faculty: req.user._id,
    maxMarks,
    dueDate: new Date(dueDate),
    allowResubmission,
    attachment,
  });

  const enrollments = await Enrollment.find({
    subject: subjectId,
    section: sectionId,
    status: 'enrolled',
  })
    .select('student')
    .lean();

  await createNotificationsForUsers(
    enrollments.map((e) => e.student),
    {
      type: 'assignment',
      title: `New assignment: ${title}`,
      message: `Due on ${new Date(dueDate).toLocaleDateString('en-IN')} · Max marks: ${maxMarks}`,
      link: '/assignments',
      metadata: { assignmentId: String(assignment._id) },
    }
  );

  await ActivityLog.create({
    actor: req.user._id,
    actorName: req.user.fullName,
    actorRole: req.user.role,
    action: 'assignment.created',
    entityType: 'Assignment',
    entityId: String(assignment._id),
    summary: `Published assignment "${title}".`,
  });

  const populated = await Assignment.findById(assignment._id)
    .populate('subject', 'name code')
    .populate('section', 'name code')
    .populate('semester', 'number label');

  return res.status(201).json({
    success: true,
    message: 'Assignment created successfully.',
    data: { assignment: populated },
  });
});

export const updateAssignment = asyncHandler(async (req, res) => {
  const assignment = await Assignment.findById(req.params.id);
  if (!assignment) throw new ApiError(404, 'Assignment not found.');

  if (req.user.role !== 'admin' && String(assignment.faculty) !== String(req.user._id)) {
    throw new ApiError(403, 'You can only edit your own assignments.');
  }

  const { title, instructions, maxMarks, dueDate, allowResubmission } = req.body;
  if (title !== undefined) assignment.title = title;
  if (instructions !== undefined) assignment.instructions = instructions;
  if (maxMarks !== undefined) assignment.maxMarks = Number(maxMarks);
  if (dueDate !== undefined) assignment.dueDate = new Date(dueDate);
  if (allowResubmission !== undefined) {
    assignment.allowResubmission = allowResubmission === true || allowResubmission === 'true';
  }

  if (req.file) {
    if (assignment.attachment?.fileId) {
      await deleteStoredFile(assignment.attachment);
    }
    assignment.attachment = await saveUploadedFile({
      buffer: req.file.buffer,
      originalname: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size,
      folder: 'assignments',
    });
  }

  await assignment.save();
  return res.status(200).json({
    success: true,
    message: 'Assignment updated successfully.',
    data: { assignment },
  });
});

export const deleteAssignment = asyncHandler(async (req, res) => {
  const assignment = await Assignment.findById(req.params.id);
  if (!assignment) throw new ApiError(404, 'Assignment not found.');

  if (req.user.role !== 'admin' && String(assignment.faculty) !== String(req.user._id)) {
    throw new ApiError(403, 'You can only delete your own assignments.');
  }

  if (assignment.attachment?.fileId) {
    await deleteStoredFile(assignment.attachment);
  }
  await Submission.deleteMany({ assignment: assignment._id });
  await assignment.deleteOne();

  return res.status(200).json({
    success: true,
    message: 'Assignment deleted successfully.',
  });
});

export const submitAssignment = asyncHandler(async (req, res) => {
  const assignment = await Assignment.findById(req.params.id);
  if (!assignment) throw new ApiError(404, 'Assignment not found.');

  const enrolled = await Enrollment.findOne({
    student: req.user._id,
    subject: assignment.subject,
    section: assignment.section,
    status: 'enrolled',
  }).lean();

  if (!enrolled && String(req.user.section?._id || req.user.section) !== String(assignment.section)) {
    throw new ApiError(403, 'You are not enrolled in this assignment section.');
  }

  if (!req.file) {
    throw new ApiError(400, 'Please attach a submission file.');
  }

  const existing = await Submission.findOne({
    assignment: assignment._id,
    student: req.user._id,
  });

  if (existing && !assignment.allowResubmission) {
    throw new ApiError(400, 'Resubmission is not enabled for this assignment.');
  }

  const uploadedFile = await saveUploadedFile({
    buffer: req.file.buffer,
    originalname: req.file.originalname,
    mimetype: req.file.mimetype,
    size: req.file.size,
    folder: 'submissions',
  });

  const now = new Date();
  const isLate = now > new Date(assignment.dueDate);
  const status = isLate ? 'Submitted late' : 'Submitted';

  let submission;
  if (existing) {
    existing.history.push({
      attemptNumber: existing.attemptNumber,
      filename: existing.file.filename,
      url: existing.file.url,
      submittedAt: existing.submittedAt,
      isLate: existing.isLate,
      notes: existing.notes,
    });
    existing.file = uploadedFile;
    existing.notes = req.body.notes || '';
    existing.submittedAt = now;
    existing.isLate = isLate;
    existing.attemptNumber += 1;
    existing.status = status;
    submission = await existing.save();
  } else {
    submission = await Submission.create({
      assignment: assignment._id,
      student: req.user._id,
      file: uploadedFile,
      notes: req.body.notes || '',
      submittedAt: now,
      isLate,
      attemptNumber: 1,
      status,
    });
  }

  return res.status(existing ? 200 : 201).json({
    success: true,
    message: 'Your assignment has been submitted successfully.',
    data: { submission },
  });
});

export const getAssignmentSubmissions = asyncHandler(async (req, res) => {
  const assignment = await Assignment.findById(req.params.id)
    .populate('subject', 'name code')
    .populate('section', 'name code')
    .lean();

  if (!assignment) throw new ApiError(404, 'Assignment not found.');

  if (req.user.role === 'faculty' && String(assignment.faculty) !== String(req.user._id)) {
    throw new ApiError(403, 'You can only view submissions for your own assignments.');
  }

  const submissions = await Submission.find({ assignment: assignment._id })
    .populate('student', 'fullName email studentId avatarUrl')
    .populate('gradedBy', 'fullName')
    .sort({ submittedAt: -1 })
    .lean();

  return res.status(200).json({
    success: true,
    data: { assignment, submissions },
  });
});

export const gradeSubmission = asyncHandler(async (req, res) => {
  const assignment = await Assignment.findById(req.params.id);
  if (!assignment) throw new ApiError(404, 'Assignment not found.');

  if (req.user.role === 'faculty' && String(assignment.faculty) !== String(req.user._id)) {
    throw new ApiError(403, 'You can only grade submissions for your own assignments.');
  }

  if (req.body.marksAwarded > assignment.maxMarks) {
    throw new ApiError(400, `Marks cannot exceed maximum marks (${assignment.maxMarks}).`);
  }

  const submission = await Submission.findOne({
    _id: req.params.submissionId,
    assignment: assignment._id,
  });
  if (!submission) throw new ApiError(404, 'Submission not found.');

  submission.marksAwarded = req.body.marksAwarded;
  submission.feedback = req.body.feedback || '';
  submission.status = 'Graded';
  submission.gradedBy = req.user._id;
  submission.gradedAt = new Date();
  await submission.save();

  await createNotificationsForUsers([submission.student], {
    type: 'grade',
    title: `Assignment graded: ${assignment.title}`,
    message: `You scored ${submission.marksAwarded}/${assignment.maxMarks}.`,
    link: '/assignments',
    metadata: { assignmentId: String(assignment._id), submissionId: String(submission._id) },
  });

  return res.status(200).json({
    success: true,
    message: 'Submission graded successfully.',
    data: { submission },
  });
});
