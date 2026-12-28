import { z } from 'zod';
import { Timetable } from '../models/Timetable.js';
import { User } from '../models/User.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { createNotificationsForUsers } from '../services/notificationService.js';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const timetableSlotSchema = z.object({
  dayOfWeek: z.enum(DAYS),
  periodNumber: z.coerce.number().int().min(1).max(10),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, 'Use HH:mm 24-hour format.'),
  endTime: z.string().regex(/^\d{2}:\d{2}$/, 'Use HH:mm 24-hour format.'),
  isBreak: z.boolean().optional().default(false),
  breakLabel: z.string().trim().max(60).optional().default(''),
  subjectId: z.string().trim().optional().nullable(),
  facultyId: z.string().trim().optional().nullable(),
  sectionId: z.string().trim().min(1),
  semesterId: z.string().trim().min(1),
  room: z.string().trim().max(60).optional().default(''),
});

function toMinutes(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

function getCampusClock() {
  const now = new Date();
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    weekday: 'long',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(now);

  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return {
    timezone: 'Asia/Kolkata',
    todayDay: map.weekday,
    currentTime: `${map.hour}:${map.minute}`,
  };
}

export function intervalsOverlap(startA, endA, startB, endB) {
  return toMinutes(startA) < toMinutes(endB) && toMinutes(startB) < toMinutes(endA);
}

async function detectTimetableConflicts(data, excludeId = null) {
  const startMin = toMinutes(data.startTime);
  const endMin = toMinutes(data.endTime);

  if (Number.isNaN(startMin) || Number.isNaN(endMin) || startMin >= endMin) {
    throw new ApiError(400, 'Invalid time period: end time must be after start time.');
  }
  if (startMin < 7 * 60 || endMin > 20 * 60) {
    throw new ApiError(400, 'Class periods must fall between 07:00 and 20:00.');
  }

  if (!data.isBreak && (!data.subjectId || !data.facultyId)) {
    throw new ApiError(400, 'Subject and faculty are required for teaching periods.');
  }

  const sameDayFilter = { dayOfWeek: data.dayOfWeek };
  if (excludeId) sameDayFilter._id = { $ne: excludeId };

  const candidates = await Timetable.find(sameDayFilter)
    .populate('section', 'name code')
    .populate('faculty', 'fullName')
    .populate('subject', 'name code')
    .lean();

  for (const slot of candidates) {
    if (!intervalsOverlap(data.startTime, data.endTime, slot.startTime, slot.endTime)) {
      continue;
    }

    if (String(slot.section?._id || slot.section) === String(data.sectionId)) {
      throw new ApiError(
        409,
        `Section conflict on ${data.dayOfWeek} (${slot.startTime}–${slot.endTime}) with ${slot.isBreak ? slot.breakLabel || 'Break' : slot.subject?.name || 'another class'}.`
      );
    }

    if (
      !data.isBreak &&
      data.facultyId &&
      slot.faculty &&
      String(slot.faculty._id || slot.faculty) === String(data.facultyId)
    ) {
      throw new ApiError(
        409,
        `Faculty conflict: ${slot.faculty.fullName} is already scheduled in ${slot.section?.name || 'another section'} (${slot.startTime}–${slot.endTime}).`
      );
    }

    if (
      !data.isBreak &&
      data.room &&
      slot.room &&
      data.room.trim().toLowerCase() === slot.room.trim().toLowerCase()
    ) {
      throw new ApiError(
        409,
        `Classroom conflict: Room ${slot.room} is already occupied on ${data.dayOfWeek} (${slot.startTime}–${slot.endTime}).`
      );
    }
  }
}

export const getTimetable = asyncHandler(async (req, res) => {
  const filter = {};

  if (req.user.role === 'student') {
    const sectionId = req.query.sectionId || req.user.section?._id || req.user.section;
    if (!sectionId) {
      return res.status(200).json({
        success: true,
        data: { slots: [], clock: getCampusClock() },
      });
    }
    filter.section = sectionId;
  } else if (req.user.role === 'faculty') {
    if (req.query.sectionId) filter.section = req.query.sectionId;
    else filter.faculty = req.user._id;
  } else if (req.query.sectionId) {
    filter.section = req.query.sectionId;
  }

  const slots = await Timetable.find(filter)
    .populate('subject', 'name code type')
    .populate('faculty', 'fullName email')
    .populate('section', 'name code')
    .populate('semester', 'number label')
    .sort({ dayOfWeek: 1, startTime: 1 })
    .lean();

  return res.status(200).json({
    success: true,
    data: {
      slots,
      clock: getCampusClock(),
    },
  });
});

export const createTimetableSlot = asyncHandler(async (req, res) => {
  await detectTimetableConflicts(req.body);

  const slot = await Timetable.create({
    dayOfWeek: req.body.dayOfWeek,
    periodNumber: req.body.periodNumber,
    startTime: req.body.startTime,
    endTime: req.body.endTime,
    isBreak: req.body.isBreak,
    breakLabel: req.body.isBreak ? req.body.breakLabel || 'Lunch Break' : '',
    subject: req.body.isBreak ? null : req.body.subjectId,
    faculty: req.body.isBreak ? null : req.body.facultyId,
    section: req.body.sectionId,
    semester: req.body.semesterId,
    room: req.body.room || '',
  });

  const sectionStudents = await User.find({
    role: 'student',
    section: req.body.sectionId,
    status: 'active',
  })
    .select('_id')
    .lean();

  await createNotificationsForUsers(
    sectionStudents.map((s) => s._id),
    {
      type: 'timetable',
      title: 'Timetable updated',
      message: `${req.body.dayOfWeek} (${req.body.startTime}–${req.body.endTime}) schedule has been updated.`,
      link: '/timetable',
    }
  );

  await ActivityLog.create({
    actor: req.user._id,
    actorName: req.user.fullName,
    actorRole: req.user.role,
    action: 'timetable.created',
    entityType: 'Timetable',
    entityId: String(slot._id),
    summary: `Added ${req.body.dayOfWeek} ${req.body.startTime}–${req.body.endTime} timetable slot.`,
  });

  const populated = await Timetable.findById(slot._id)
    .populate('subject', 'name code type')
    .populate('faculty', 'fullName')
    .populate('section', 'name code')
    .populate('semester', 'number label');

  return res.status(201).json({
    success: true,
    message: 'Timetable entry added.',
    data: { slot: populated },
  });
});

export const updateTimetableSlot = asyncHandler(async (req, res) => {
  const existing = await Timetable.findById(req.params.id);
  if (!existing) throw new ApiError(404, 'Timetable entry not found.');

  await detectTimetableConflicts(req.body, existing._id);

  existing.dayOfWeek = req.body.dayOfWeek;
  existing.periodNumber = req.body.periodNumber;
  existing.startTime = req.body.startTime;
  existing.endTime = req.body.endTime;
  existing.isBreak = req.body.isBreak;
  existing.breakLabel = req.body.isBreak ? req.body.breakLabel || 'Lunch Break' : '';
  existing.subject = req.body.isBreak ? null : req.body.subjectId;
  existing.faculty = req.body.isBreak ? null : req.body.facultyId;
  existing.section = req.body.sectionId;
  existing.semester = req.body.semesterId;
  existing.room = req.body.room || '';
  await existing.save();

  return res.status(200).json({
    success: true,
    message: 'Timetable entry updated.',
    data: { slot: existing },
  });
});

export const deleteTimetableSlot = asyncHandler(async (req, res) => {
  const slot = await Timetable.findByIdAndDelete(req.params.id);
  if (!slot) throw new ApiError(404, 'Timetable entry not found.');
  return res.status(200).json({ success: true, message: 'Timetable entry deleted.' });
});
