import { AttendanceRecord } from '../models/AttendanceRecord.js';
import { AttendanceSession } from '../models/AttendanceSession.js';
import { Assignment } from '../models/Assignment.js';
import { Submission } from '../models/Submission.js';
import { Resource } from '../models/Resource.js';
import { Timetable } from '../models/Timetable.js';
import { Event } from '../models/Event.js';
import { Announcement } from '../models/Announcement.js';
import { Enrollment } from '../models/Enrollment.js';
import { FacultyAssignment } from '../models/FacultyAssignment.js';
import { Subject } from '../models/Subject.js';
import { SystemSettings } from '../models/SystemSettings.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { calculateAttendanceMetrics } from '../services/attendanceService.js';

function getTodayWeekdayKolkata() {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    weekday: 'long',
  }).format(new Date());
}

export const getStudentDashboard = asyncHandler(async (req, res) => {
  const user = req.user;
  const sectionId = user.section?._id || user.section;
  const deptId = user.department?._id || user.department;
  const todayDay = getTodayWeekdayKolkata();

  const [settings, enrollments, records, resources, upcomingEvents, announcements, todayTimetable] =
    await Promise.all([
      SystemSettings.findOne({ key: 'default' }).lean(),
      Enrollment.find({ student: user._id, status: 'enrolled' })
        .populate('subject', 'name code credits type')
        .lean(),
      AttendanceRecord.find({ student: user._id })
        .populate('subject', 'name code')
        .sort({ dateKey: 1 })
        .lean(),
      Resource.find(
        sectionId ? { $or: [{ section: null }, { section: sectionId }] } : {}
      )
        .populate('subject', 'name code')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      Event.find({ status: 'Upcoming', endDate: { $gte: new Date() } })
        .sort({ startDate: 1 })
        .limit(4)
        .lean(),
      Announcement.find({
        $or: [
          { scope: 'College' },
          ...(deptId ? [{ scope: 'Department', department: deptId }] : []),
          ...(sectionId ? [{ scope: 'Section', section: sectionId }] : []),
        ],
      })
        .select('-readBy')
        .sort({ isPinned: -1, publishedAt: -1 })
        .limit(4)
        .lean(),
      sectionId
        ? Timetable.find({ section: sectionId, dayOfWeek: todayDay })
            .populate('subject', 'name code')
            .populate('faculty', 'fullName')
            .sort({ startTime: 1 })
            .lean()
        : Promise.resolve([]),
    ]);

  const targetPercent = settings?.attendanceTargetPercent || 75;
  const subjectStats = new Map();

  for (const enr of enrollments) {
    if (!enr.subject) continue;
    subjectStats.set(String(enr.subject._id), {
      subjectId: String(enr.subject._id),
      subjectName: enr.subject.name,
      subjectCode: enr.subject.code,
      attended: 0,
      conducted: 0,
    });
  }

  let totalAttended = 0;
  let totalConducted = 0;
  const dailyMap = new Map();

  for (const rec of records) {
    const sid = String(rec.subject?._id || rec.subject);
    if (!subjectStats.has(sid)) {
      subjectStats.set(sid, {
        subjectId: sid,
        subjectName: rec.subject?.name || 'Subject',
        subjectCode: rec.subject?.code || '',
        attended: 0,
        conducted: 0,
      });
    }
    const sub = subjectStats.get(sid);
    sub.conducted += 1;
    totalConducted += 1;
    if (rec.status === 'Present') {
      sub.attended += 1;
      totalAttended += 1;
    }

    if (!dailyMap.has(rec.dateKey)) {
      dailyMap.set(rec.dateKey, { dateKey: rec.dateKey, present: 0, total: 0 });
    }
    const dayObj = dailyMap.get(rec.dateKey);
    dayObj.total += 1;
    if (rec.status === 'Present') dayObj.present += 1;
  }

  const subjectAttendance = Array.from(subjectStats.values()).map((sub) => ({
    ...sub,
    ...calculateAttendanceMetrics({
      attended: sub.attended,
      conducted: sub.conducted,
      targetPercent,
    }),
  }));

  const overallAttendance = calculateAttendanceMetrics({
    attended: totalAttended,
    conducted: totalConducted,
    targetPercent,
  });

  const weeklyAttendance = Array.from(dailyMap.values())
    .slice(-7)
    .map((d) => ({
      date: d.dateKey.slice(5),
      percentage: d.total ? Math.round((d.present / d.total) * 100) : 0,
      present: d.present,
      total: d.total,
    }));

  const assignmentFilter = enrollments.length
    ? {
        isPublished: true,
        $or: enrollments.map((e) => ({ subject: e.subject?._id, section: e.section })),
      }
    : sectionId
    ? { isPublished: true, section: sectionId }
    : { isPublished: true, _id: null };

  const assignments = await Assignment.find(assignmentFilter)
    .select('-instructions')
    .populate('subject', 'name code')
    .sort({ dueDate: 1 })
    .lean();

  const submissions = await Submission.find({
    assignment: { $in: assignments.map((a) => a._id) },
    student: user._id,
  }).lean();
  const subMap = new Map(submissions.map((s) => [String(s.assignment), s]));

  const pendingAssignments = assignments
    .filter((a) => !subMap.has(String(a._id)))
    .map((a) => ({
      ...a,
      computedStatus: new Date() > new Date(a.dueDate) ? 'Overdue' : 'Pending',
    }));

  return res.status(200).json({
    success: true,
    data: {
      overallAttendance,
      subjectAttendance,
      weeklyAttendance,
      pendingAssignmentsCount: pendingAssignments.length,
      upcomingAssignments: pendingAssignments.slice(0, 5),
      todayTimetable,
      todayDay,
      recentAnnouncements: announcements,
      recentResources: resources,
      upcomingEvents,
    },
  });
});

export const getFacultyDashboard = asyncHandler(async (req, res) => {
  const facultyId = req.user._id;
  const todayDay = getTodayWeekdayKolkata();

  const [assignmentsAllocated, todayClasses, myAssignments, recentSessions] = await Promise.all([
    FacultyAssignment.find({ faculty: facultyId })
      .populate('subject', 'name code type credits')
      .populate('section', 'name code')
      .populate('semester', 'number label')
      .lean(),
    Timetable.find({ faculty: facultyId, dayOfWeek: todayDay, isBreak: false })
      .populate('subject', 'name code')
      .populate('section', 'name code')
      .sort({ startTime: 1 })
      .lean(),
    Assignment.find({ faculty: facultyId })
      .populate('subject', 'name code')
      .populate('section', 'name code')
      .sort({ dueDate: 1 })
      .lean(),
    AttendanceSession.find({ faculty: facultyId })
      .populate('subject', 'name code')
      .populate('section', 'name code')
      .sort({ dateKey: -1, period: -1 })
      .limit(6)
      .lean(),
  ]);

  const assignmentIds = myAssignments.map((a) => a._id);
  const pendingEvaluations = assignmentIds.length
    ? await Submission.countDocuments({
        assignment: { $in: assignmentIds },
        status: { $in: ['Submitted', 'Submitted late'] },
      })
    : 0;

  const classPairs = assignmentsAllocated.map((a) => ({
    subject: a.subject?._id,
    section: a.section?._id,
    status: 'enrolled',
  }));
  const totalStudents = classPairs.length
    ? (await Enrollment.distinct('student', { $or: classPairs })).length
    : 0;

  return res.status(200).json({
    success: true,
    data: {
      assignedClasses: assignmentsAllocated,
      todayClasses,
      todayDay,
      totalStudents,
      pendingEvaluations,
      recentAssignments: myAssignments.slice(0, 5),
      recentSessions,
    },
  });
});

export const globalSearch = asyncHandler(async (req, res) => {
  const q = String(req.query.q || '').trim();
  if (!q) {
    return res.status(200).json({
      success: true,
      data: { assignments: [], subjects: [], resources: [], events: [], announcements: [] },
    });
  }

  const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  const sectionId = req.user.section?._id || req.user.section;
  const deptId = req.user.department?._id || req.user.department;

  const assignmentFilter = { title: regex, isPublished: true };
  if (req.user.role === 'student' && sectionId) assignmentFilter.section = sectionId;
  if (req.user.role === 'faculty') assignmentFilter.faculty = req.user._id;

  const [assignments, subjects, resources, events, announcements] = await Promise.all([
    Assignment.find(assignmentFilter)
      .populate('subject', 'name code')
      .limit(5)
      .lean(),
    Subject.find({ $or: [{ name: regex }, { code: regex }], isActive: true })
      .limit(5)
      .lean(),
    Resource.find({
      $or: [{ title: regex }, { description: regex }],
      ...(req.user.role === 'student' && sectionId
        ? { $and: [{ $or: [{ section: null }, { section: sectionId }] }] }
        : {}),
    })
      .populate('subject', 'name code')
      .limit(5)
      .lean(),
    Event.find({ $or: [{ title: regex }, { description: regex }, { venue: regex }] })
      .limit(5)
      .lean(),
    Announcement.find({
      $or: [{ title: regex }, { body: regex }],
      ...(req.user.role !== 'admin'
        ? {
            $and: [
              {
                $or: [
                  { scope: 'College' },
                  ...(deptId ? [{ scope: 'Department', department: deptId }] : []),
                  ...(sectionId ? [{ scope: 'Section', section: sectionId }] : []),
                ],
              },
            ],
          }
        : {}),
    })
      .limit(5)
      .lean(),
  ]);

  return res.status(200).json({
    success: true,
    data: { assignments, subjects, resources, events, announcements },
  });
});
