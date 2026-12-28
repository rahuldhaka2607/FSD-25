import { z } from 'zod';
import { Department } from '../models/Department.js';
import { Course } from '../models/Course.js';
import { Semester } from '../models/Semester.js';
import { Section } from '../models/Section.js';
import { Subject } from '../models/Subject.js';
import { Enrollment } from '../models/Enrollment.js';
import { FacultyAssignment } from '../models/FacultyAssignment.js';
import { User } from '../models/User.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const departmentSchema = z.object({
  name: z.string().trim().min(2).max(120),
  code: z.string().trim().min(2).max(16).toUpperCase(),
  description: z.string().trim().max(300).optional(),
  headName: z.string().trim().max(80).optional(),
});

export const courseSchema = z.object({
  name: z.string().trim().min(2).max(120),
  code: z.string().trim().min(2).max(20).toUpperCase(),
  department: z.string().trim().min(1),
  durationSemesters: z.coerce.number().int().min(1).max(12).optional().default(8),
});

export const semesterSchema = z.object({
  number: z.coerce.number().int().min(1).max(12),
  label: z.string().trim().min(2).max(60),
  academicYear: z.string().trim().min(4).max(20).default('2026-27'),
  isCurrent: z.boolean().optional().default(false),
});

export const sectionSchema = z.object({
  name: z.string().trim().min(1).max(60),
  code: z.string().trim().min(2).max(24).toUpperCase(),
  department: z.string().trim().min(1),
  course: z.string().trim().optional().nullable(),
  semester: z.string().trim().min(1),
  capacity: z.coerce.number().int().min(1).max(300).optional().default(60),
});

export const subjectSchema = z.object({
  name: z.string().trim().min(2).max(120),
  code: z.string().trim().min(2).max(24).toUpperCase(),
  department: z.string().trim().min(1),
  semester: z.string().trim().min(1),
  credits: z.coerce.number().min(1).max(8).optional().default(4),
  type: z.enum(['Theory', 'Lab', 'Elective']).optional().default('Theory'),
  description: z.string().trim().max(300).optional(),
});

export const enrollmentSchema = z.object({
  studentId: z.string().trim().min(1),
  subjectId: z.string().trim().min(1),
  sectionId: z.string().trim().min(1),
  semesterId: z.string().trim().min(1),
  departmentId: z.string().trim().min(1),
  academicYear: z.string().trim().optional().default('2026-27'),
});

export const bulkEnrollmentSchema = z.object({
  sectionId: z.string().trim().min(1),
  subjectId: z.string().trim().min(1),
});

export const facultyAssignmentSchema = z.object({
  facultyId: z.string().trim().min(1),
  subjectId: z.string().trim().min(1),
  sectionId: z.string().trim().min(1),
  semesterId: z.string().trim().min(1),
  departmentId: z.string().trim().min(1),
  academicYear: z.string().trim().optional().default('2026-27'),
  isPrimary: z.boolean().optional().default(true),
});

export const getAcademicStructure = asyncHandler(async (_req, res) => {
  const [departments, courses, semesters, sections, subjects] = await Promise.all([
    Department.find({ isActive: true }).sort({ name: 1 }).lean(),
    Course.find({ isActive: true }).populate('department', 'name code').sort({ name: 1 }).lean(),
    Semester.find({ isActive: true }).sort({ number: 1 }).lean(),
    Section.find({ isActive: true })
      .populate('department', 'name code')
      .populate('semester', 'number label')
      .sort({ name: 1 })
      .lean(),
    Subject.find({ isActive: true })
      .populate('department', 'name code')
      .populate('semester', 'number label')
      .sort({ code: 1 })
      .lean(),
  ]);

  return res.status(200).json({
    success: true,
    data: { departments, courses, semesters, sections, subjects },
  });
});

export const createDepartment = asyncHandler(async (req, res) => {
  const department = await Department.create(req.body);
  await ActivityLog.create({
    actor: req.user._id,
    actorName: req.user.fullName,
    actorRole: req.user.role,
    action: 'department.created',
    entityType: 'Department',
    entityId: String(department._id),
    summary: `Created department ${department.name} (${department.code}).`,
  });
  return res.status(201).json({ success: true, data: { department } });
});

export const createCourse = asyncHandler(async (req, res) => {
  const course = await Course.create(req.body);
  return res.status(201).json({ success: true, data: { course } });
});

export const createSemester = asyncHandler(async (req, res) => {
  if (req.body.isCurrent) {
    await Semester.updateMany({}, { isCurrent: false });
  }
  const semester = await Semester.create(req.body);
  return res.status(201).json({ success: true, data: { semester } });
});

export const createSection = asyncHandler(async (req, res) => {
  const section = await Section.create(req.body);
  return res.status(201).json({ success: true, data: { section } });
});

export const createSubject = asyncHandler(async (req, res) => {
  const subject = await Subject.create(req.body);
  await ActivityLog.create({
    actor: req.user._id,
    actorName: req.user.fullName,
    actorRole: req.user.role,
    action: 'subject.created',
    entityType: 'Subject',
    entityId: String(subject._id),
    summary: `Created subject ${subject.name} (${subject.code}).`,
  });
  return res.status(201).json({ success: true, data: { subject } });
});

export const updateSubject = asyncHandler(async (req, res) => {
  const subject = await Subject.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!subject) throw new ApiError(404, 'Subject not found.');
  return res.status(200).json({ success: true, data: { subject } });
});

export const deleteSubject = asyncHandler(async (req, res) => {
  const subject = await Subject.findByIdAndUpdate(
    req.params.id,
    { isActive: false },
    { new: true }
  );
  if (!subject) throw new ApiError(404, 'Subject not found.');
  return res.status(200).json({ success: true, message: 'Subject archived successfully.' });
});

export const getEnrollments = asyncHandler(async (req, res) => {
  const filter = { status: 'enrolled' };

  if (req.user.role === 'student') {
    filter.student = req.user._id;
  } else if (req.user.role === 'faculty') {
    const assignments = await FacultyAssignment.find({ faculty: req.user._id }).lean();
    const pairs = assignments.map((a) => ({ section: a.section, subject: a.subject }));
    if (pairs.length === 0) {
      return res.status(200).json({ success: true, data: { enrollments: [] } });
    }
    filter.$or = pairs;
  }

  if (req.query.sectionId) filter.section = req.query.sectionId;
  if (req.query.subjectId) filter.subject = req.query.subjectId;
  if (req.query.semesterId) filter.semester = req.query.semesterId;

  const enrollments = await Enrollment.find(filter)
    .populate('student', 'fullName email studentId avatarUrl section semester')
    .populate('subject', 'name code credits type')
    .populate('section', 'name code')
    .populate('semester', 'number label')
    .populate('department', 'name code')
    .sort({ createdAt: -1 })
    .lean();

  return res.status(200).json({ success: true, data: { enrollments } });
});

export const createEnrollment = asyncHandler(async (req, res) => {
  const student = await User.findById(req.body.studentId);
  if (!student || student.role !== 'student') {
    throw new ApiError(404, 'Student record not found.');
  }

  const enrollment = await Enrollment.findOneAndUpdate(
    {
      student: req.body.studentId,
      subject: req.body.subjectId,
      semester: req.body.semesterId,
    },
    {
      student: req.body.studentId,
      subject: req.body.subjectId,
      section: req.body.sectionId,
      semester: req.body.semesterId,
      department: req.body.departmentId,
      academicYear: req.body.academicYear,
      status: 'enrolled',
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  await ActivityLog.create({
    actor: req.user._id,
    actorName: req.user.fullName,
    actorRole: req.user.role,
    action: 'enrollment.created',
    entityType: 'Enrollment',
    entityId: String(enrollment._id),
    summary: `Enrolled ${student.fullName} in subject ${req.body.subjectId}.`,
  });

  return res.status(201).json({ success: true, data: { enrollment } });
});

export const bulkEnrollSection = asyncHandler(async (req, res) => {
  const section = await Section.findById(req.body.sectionId);
  const subject = await Subject.findById(req.body.subjectId);
  if (!section || !subject) {
    throw new ApiError(404, 'Section or subject was not found.');
  }

  const students = await User.find({
    role: 'student',
    section: section._id,
    status: 'active',
  }).select('_id');

  const ops = students.map((st) => ({
    updateOne: {
      filter: {
        student: st._id,
        subject: subject._id,
        semester: section.semester,
      },
      update: {
        $set: {
          section: section._id,
          department: section.department,
          status: 'enrolled',
        },
      },
      upsert: true,
    },
  }));

  if (ops.length > 0) {
    await Enrollment.bulkWrite(ops);
  }

  return res.status(200).json({
    success: true,
    message: `Processed enrollments for ${students.length} students in ${section.name}.`,
    data: { count: students.length },
  });
});

export const removeEnrollment = asyncHandler(async (req, res) => {
  const enrollment = await Enrollment.findByIdAndDelete(req.params.id);
  if (!enrollment) throw new ApiError(404, 'Enrollment record not found.');
  return res.status(200).json({ success: true, message: 'Enrollment removed.' });
});

export const getFacultyAssignments = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.user.role === 'faculty') {
    filter.faculty = req.user._id;
  } else if (req.query.facultyId) {
    filter.faculty = req.query.facultyId;
  }

  if (req.query.sectionId) filter.section = req.query.sectionId;
  if (req.query.subjectId) filter.subject = req.query.subjectId;

  const assignments = await FacultyAssignment.find(filter)
    .populate('faculty', 'fullName email employeeId designation avatarUrl')
    .populate('subject', 'name code credits type')
    .populate('section', 'name code')
    .populate('semester', 'number label')
    .populate('department', 'name code')
    .sort({ createdAt: -1 })
    .lean();

  return res.status(200).json({ success: true, data: { assignments } });
});

export const createFacultyAssignment = asyncHandler(async (req, res) => {
  const faculty = await User.findById(req.body.facultyId);
  if (!faculty || faculty.role !== 'faculty') {
    throw new ApiError(404, 'Faculty user not found.');
  }

  const assignment = await FacultyAssignment.findOneAndUpdate(
    {
      faculty: req.body.facultyId,
      subject: req.body.subjectId,
      section: req.body.sectionId,
      semester: req.body.semesterId,
    },
    {
      faculty: req.body.facultyId,
      subject: req.body.subjectId,
      section: req.body.sectionId,
      semester: req.body.semesterId,
      department: req.body.departmentId,
      academicYear: req.body.academicYear,
      isPrimary: req.body.isPrimary,
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  await ActivityLog.create({
    actor: req.user._id,
    actorName: req.user.fullName,
    actorRole: req.user.role,
    action: 'faculty.assigned',
    entityType: 'FacultyAssignment',
    entityId: String(assignment._id),
    summary: `Allocated ${faculty.fullName} to subject ${req.body.subjectId} (section ${req.body.sectionId}).`,
  });

  return res.status(201).json({ success: true, data: { assignment } });
});

export const deleteFacultyAssignment = asyncHandler(async (req, res) => {
  const assignment = await FacultyAssignment.findByIdAndDelete(req.params.id);
  if (!assignment) throw new ApiError(404, 'Faculty assignment not found.');
  return res.status(200).json({ success: true, message: 'Faculty assignment removed.' });
});
