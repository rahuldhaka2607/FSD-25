import { z } from 'zod';
import { AttendanceSession } from '../models/AttendanceSession.js';
import { AttendanceRecord } from '../models/AttendanceRecord.js';
import { Enrollment } from '../models/Enrollment.js';
import { FacultyAssignment } from '../models/FacultyAssignment.js';
import { SystemSettings } from '../models/SystemSettings.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { buildAttendanceCsv, calculateAttendanceMetrics } from '../services/attendanceService.js';
import { createNotificationsForUsers } from '../services/notificationService.js';

export const upsertSessionSchema = z.object({
  subjectId: z.string().trim().min(1),
  sectionId: z.string().trim().min(1),
  semesterId: z.string().trim().min(1),
  dateKey: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD date format.'),
  period: z.coerce.number().int().min(1).max(8),
  topic: z.string().trim().max(200).optional().default(''),
  records: z
    .array(
      z.object({
        studentId: z.string().trim().min(1),
        status: z.enum(['Present', 'Absent', 'Leave']),
        remarks: z.string().trim().max(160).optional().default(''),
      })
    )
    .min(1, 'At least one student attendance entry is required.'),
});

async function assertFacultyAuthorizedForClass(user, subjectId, sectionId) {
  if (user.role === 'admin') return;
  const assigned = await FacultyAssignment.findOne({
    faculty: user._id,
    subject: subjectId,
    section: sectionId,
  }).lean();
  if (!assigned) {
    throw new ApiError(403, 'You are not assigned to this subject and section.');
  }
}

export const getClassRosterForAttendance = asyncHandler(async (req, res) => {
  const { subjectId, sectionId, dateKey, period } = req.query;
  if (!subjectId || !sectionId) {
    throw new ApiError(400, 'subjectId and sectionId are required.');
  }

  await assertFacultyAuthorizedForClass(req.user, subjectId, sectionId);

  const enrollments = await Enrollment.find({
    subject: subjectId,
    section: sectionId,
    status: 'enrolled',
  })
    .populate('student', 'fullName email studentId avatarUrl')
    .lean();

  let existingSession = null;
  const existingMap = new Map();

  if (dateKey && period) {
    existingSession = await AttendanceSession.findOne({
      subject: subjectId,
      section: sectionId,
      dateKey,
      period: Number(period),
    }).lean();

    if (existingSession) {
      const records = await AttendanceRecord.find({ session: existingSession._id }).lean();
      for (const rec of records) {
        existingMap.set(String(rec.student), rec);
      }
    }
  }

  const students = enrollments
    .filter((e) => e.student)
    .map((e) => {
      const prev = existingMap.get(String(e.student._id));
      return {
        _id: e.student._id,
        fullName: e.student.fullName,
        email: e.student.email,
        studentId: e.student.studentId,
        avatarUrl: e.student.avatarUrl,
        status: prev?.status || 'Present',
        remarks: prev?.remarks || '',
      };
    })
    .sort((a, b) => (a.studentId || a.fullName).localeCompare(b.studentId || b.fullName));

  return res.status(200).json({
    success: true,
    data: {
      session: existingSession,
      students,
    },
  });
});

export const markOrUpdateAttendance = asyncHandler(async (req, res) => {
  const { subjectId, sectionId, semesterId, dateKey, period, topic, records } = req.body;

  await assertFacultyAuthorizedForClass(req.user, subjectId, sectionId);

  let presentCount = 0;
  let absentCount = 0;
  let leaveCount = 0;
  for (const r of records) {
    if (r.status === 'Present') presentCount += 1;
    else if (r.status === 'Absent') absentCount += 1;
    else leaveCount += 1;
  }

  const existing = await AttendanceSession.findOne({
    subject: subjectId,
    section: sectionId,
    dateKey,
    period,
  });

  const session = await AttendanceSession.findOneAndUpdate(
    { subject: subjectId, section: sectionId, dateKey, period },
    {
      subject: subjectId,
      section: sectionId,
      semester: semesterId,
      faculty: existing?.faculty || req.user._id,
      dateKey,
      period,
      topic,
      presentCount,
      absentCount,
      leaveCount,
      totalCount: records.length,
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  const ops = records.map((r) => ({
    updateOne: {
      filter: { session: session._id, student: r.studentId },
      update: {
        $set: {
          session: session._id,
          student: r.studentId,
          subject: subjectId,
          section: sectionId,
          dateKey,
          period,
          status: r.status,
          remarks: r.remarks || '',
          markedBy: req.user._id,
        },
      },
      upsert: true,
    },
  }));

  await AttendanceRecord.bulkWrite(ops);

  const absentStudentIds = records
    .filter((r) => r.status === 'Absent')
    .map((r) => r.studentId);

  if (absentStudentIds.length > 0 && !existing) {
    await createNotificationsForUsers(absentStudentIds, {
      type: 'attendance',
      title: 'Attendance recorded',
      message: `Marked Absent for Period ${period} on ${dateKey}. Check your subject attendance breakdown.`,
      link: '/attendance',
      metadata: { sessionId: String(session._id), dateKey, period },
    });
  }

  await ActivityLog.create({
    actor: req.user._id,
    actorName: req.user.fullName,
    actorRole: req.user.role,
    action: existing ? 'attendance.updated' : 'attendance.marked',
    entityType: 'AttendanceSession',
    entityId: String(session._id),
    summary: `${existing ? 'Updated' : 'Marked'} attendance for ${dateKey} (Period ${period}): ${presentCount}/${records.length} present.`,
  });

  return res.status(existing ? 200 : 201).json({
    success: true,
    message: existing ? 'Attendance session updated.' : 'Attendance recorded successfully.',
    data: { session },
  });
});

export const getAttendanceSessions = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.user.role === 'faculty') {
    const assignments = await FacultyAssignment.find({ faculty: req.user._id }).lean();
    if (!assignments.length) {
      return res.status(200).json({ success: true, data: { sessions: [] } });
    }
    filter.$or = assignments.map((a) => ({ subject: a.subject, section: a.section }));
  }

  if (req.query.subjectId) filter.subject = req.query.subjectId;
  if (req.query.sectionId) filter.section = req.query.sectionId;

  const sessions = await AttendanceSession.find(filter)
    .populate('subject', 'name code')
    .populate('section', 'name code')
    .populate('faculty', 'fullName')
    .sort({ dateKey: -1, period: -1 })
    .limit(50)
    .lean();

  return res.status(200).json({ success: true, data: { sessions } });
});

export const getMyAttendanceSummary = asyncHandler(async (req, res) => {
  const studentId = req.user._id;
  const settings = await SystemSettings.findOne({ key: 'default' }).lean();
  const defaultTarget = settings?.attendanceTargetPercent || 75;
  const targetPercent = Number(req.query.target) || defaultTarget;

  const [enrollments, records] = await Promise.all([
    Enrollment.find({ student: studentId, status: 'enrolled' })
      .populate('subject', 'name code credits type')
      .lean(),
    AttendanceRecord.find({ student: studentId })
      .populate('subject', 'name code')
      .sort({ dateKey: -1, period: -1 })
      .lean(),
  ]);

  const bySubjectMap = new Map();
  for (const enr of enrollments) {
    if (!enr.subject) continue;
    bySubjectMap.set(String(enr.subject._id), {
      subjectId: String(enr.subject._id),
      subjectName: enr.subject.name,
      subjectCode: enr.subject.code,
      type: enr.subject.type,
      attended: 0,
      absent: 0,
      leave: 0,
      conducted: 0,
    });
  }

  const dailyMap = new Map();
  let totalAttended = 0;
  let totalConducted = 0;
  let totalLeave = 0;

  for (const rec of records) {
    const subId = String(rec.subject?._id || rec.subject);
    if (!bySubjectMap.has(subId)) {
      bySubjectMap.set(subId, {
        subjectId: subId,
        subjectName: rec.subject?.name || 'Subject',
        subjectCode: rec.subject?.code || '',
        type: 'Theory',
        attended: 0,
        absent: 0,
        leave: 0,
        conducted: 0,
      });
    }

    const entry = bySubjectMap.get(subId);
    entry.conducted += 1;
    totalConducted += 1;

    if (rec.status === 'Present') {
      entry.attended += 1;
      totalAttended += 1;
    } else if (rec.status === 'Leave') {
      entry.leave += 1;
      totalLeave += 1;
    } else {
      entry.absent += 1;
    }

    if (!dailyMap.has(rec.dateKey)) {
      dailyMap.set(rec.dateKey, { dateKey: rec.dateKey, present: 0, absent: 0, leave: 0, total: 0 });
    }
    const dayEntry = dailyMap.get(rec.dateKey);
    dayEntry.total += 1;
    if (rec.status === 'Present') dayEntry.present += 1;
    else if (rec.status === 'Leave') dayEntry.leave += 1;
    else dayEntry.absent += 1;
  }

  const subjects = Array.from(bySubjectMap.values()).map((sub) => ({
    ...sub,
    ...calculateAttendanceMetrics({
      attended: sub.attended,
      conducted: sub.conducted,
      targetPercent,
    }),
  }));

  const overall = {
    ...calculateAttendanceMetrics({
      attended: totalAttended,
      conducted: totalConducted,
      targetPercent,
    }),
    leaveCount: totalLeave,
  };

  const trend = Array.from(dailyMap.values())
    .sort((a, b) => a.dateKey.localeCompare(b.dateKey))
    .slice(-14)
    .map((d) => ({
      ...d,
      percentage: d.total ? Math.round((d.present / d.total) * 100) : 0,
    }));

  return res.status(200).json({
    success: true,
    data: {
      overall,
      subjects,
      trend,
      history: records.slice(0, 120),
    },
  });
});

export const getAttendanceReport = asyncHandler(async (req, res) => {
  const { subjectId, sectionId, format } = req.query;

  if (req.user.role === 'faculty' && subjectId && sectionId) {
    await assertFacultyAuthorizedForClass(req.user, subjectId, sectionId);
  }

  const enrollFilter = { status: 'enrolled' };
  if (subjectId) enrollFilter.subject = subjectId;
  if (sectionId) enrollFilter.section = sectionId;

  if (req.user.role === 'faculty') {
    const assignments = await FacultyAssignment.find({ faculty: req.user._id }).lean();
    if (!assignments.length) {
      return res.status(200).json({ success: true, data: { report: [] } });
    }
    if (!subjectId && !sectionId) {
      enrollFilter.$or = assignments.map((a) => ({ subject: a.subject, section: a.section }));
    }
  }

  const enrollments = await Enrollment.find(enrollFilter)
    .populate('student', 'fullName studentId email')
    .populate('subject', 'name code')
    .populate('section', 'name code')
    .lean();

  const recordFilter = {};
  if (subjectId) recordFilter.subject = subjectId;
  if (sectionId) recordFilter.section = sectionId;

  const records = await AttendanceRecord.find(recordFilter).lean();
  const statsMap = new Map();

  for (const r of records) {
    const key = `${r.student}:${r.subject}`;
    if (!statsMap.has(key)) {
      statsMap.set(key, { conducted: 0, attended: 0, absent: 0, leave: 0 });
    }
    const stat = statsMap.get(key);
    stat.conducted += 1;
    if (r.status === 'Present') stat.attended += 1;
    else if (r.status === 'Leave') stat.leave += 1;
    else stat.absent += 1;
  }

  const report = enrollments
    .filter((e) => e.student && e.subject)
    .map((e) => {
      const key = `${e.student._id}:${e.subject._id}`;
      const stat = statsMap.get(key) || { conducted: 0, attended: 0, absent: 0, leave: 0 };
      const pct = stat.conducted ? Number(((stat.attended / stat.conducted) * 100).toFixed(1)) : 0;
      return {
        studentMongoId: String(e.student._id),
        studentId: e.student.studentId || '',
        studentName: e.student.fullName,
        email: e.student.email,
        sectionName: e.section?.name || '',
        subjectCode: e.subject.code,
        subjectName: e.subject.name,
        conducted: stat.conducted,
        attended: stat.attended,
        absent: stat.absent,
        leave: stat.leave,
        percentage: pct,
      };
    });

  if (format === 'csv') {
    const csv = buildAttendanceCsv(report);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="campusplus-attendance-report.csv"');
    return res.status(200).send(csv);
  }

  return res.status(200).json({ success: true, data: { report } });
});
