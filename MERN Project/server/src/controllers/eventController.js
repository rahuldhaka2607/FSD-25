import { z } from 'zod';
import { Event } from '../models/Event.js';
import { EventRegistration } from '../models/EventRegistration.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { createNotificationsForUsers } from '../services/notificationService.js';

const CATEGORIES = [
  'Hackathon',
  'Coding Competition',
  'Photography',
  'Chess Tournament',
  'Technical Workshop',
  'Cultural Activity',
  'Seminar',
];

export const eventSchema = z.object({
  title: z.string().trim().min(3).max(160),
  description: z.string().trim().min(10).max(2500),
  category: z.enum(CATEGORIES),
  venue: z.string().trim().min(2).max(140),
  startDate: z.string().min(1),
  endDate: z.string().min(1),
  registrationDeadline: z.string().min(1),
  capacity: z.coerce.number().int().min(1).max(2000).default(100),
  organizer: z.string().trim().max(120).optional().default('CampusPlus Student Activities'),
  bannerTone: z.enum(['sage', 'blue', 'lavender', 'peach', 'amber']).optional().default('sage'),
  status: z.enum(['Upcoming', 'Completed', 'Cancelled']).optional().default('Upcoming'),
});

export const listEvents = asyncHandler(async (req, res) => {
  const { category, status, search } = req.query;
  const filter = {};
  if (category && category !== 'All') filter.category = category;
  if (status && status !== 'All') filter.status = status;
  if (search) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ title: regex }, { description: regex }, { venue: regex }];
  }

  const events = await Event.find(filter)
    .populate('createdBy', 'fullName')
    .sort({ startDate: 1 })
    .lean();

  const eventIds = events.map((e) => e._id);
  const registrations = await EventRegistration.find({
    event: { $in: eventIds },
    status: 'Registered',
  })
    .select('event user')
    .lean();

  const countMap = new Map();
  const userRegisteredSet = new Set();

  for (const reg of registrations) {
    const eid = String(reg.event);
    countMap.set(eid, (countMap.get(eid) || 0) + 1);
    if (String(reg.user) === String(req.user._id)) {
      userRegisteredSet.add(eid);
    }
  }

  const now = new Date();
  const enriched = events.map((ev) => {
    const derivedStatus =
      ev.status === 'Cancelled'
        ? 'Cancelled'
        : new Date(ev.endDate) < now
        ? 'Completed'
        : ev.status;

    return {
      ...ev,
      status: derivedStatus,
      registeredCount: countMap.get(String(ev._id)) || 0,
      isRegistered: userRegisteredSet.has(String(ev._id)),
    };
  });

  return res.status(200).json({ success: true, data: { events: enriched } });
});

export const createEvent = asyncHandler(async (req, res) => {
  const { startDate, endDate, registrationDeadline } = req.body;
  if (new Date(endDate) < new Date(startDate)) {
    throw new ApiError(400, 'Event end date must be after start date.');
  }

  const event = await Event.create({
    ...req.body,
    startDate: new Date(startDate),
    endDate: new Date(endDate),
    registrationDeadline: new Date(registrationDeadline),
    createdBy: req.user._id,
  });

  await ActivityLog.create({
    actor: req.user._id,
    actorName: req.user.fullName,
    actorRole: req.user.role,
    action: 'event.created',
    entityType: 'Event',
    entityId: String(event._id),
    summary: `Published campus event "${event.title}".`,
  });

  return res.status(201).json({
    success: true,
    message: 'Campus event created successfully.',
    data: { event },
  });
});

export const updateEvent = asyncHandler(async (req, res) => {
  const event = await Event.findByIdAndUpdate(
    req.params.id,
    {
      ...req.body,
      startDate: new Date(req.body.startDate),
      endDate: new Date(req.body.endDate),
      registrationDeadline: new Date(req.body.registrationDeadline),
    },
    { new: true, runValidators: true }
  );
  if (!event) throw new ApiError(404, 'Event not found.');
  return res.status(200).json({ success: true, message: 'Event updated.', data: { event } });
});

export const deleteEvent = asyncHandler(async (req, res) => {
  const event = await Event.findByIdAndDelete(req.params.id);
  if (!event) throw new ApiError(404, 'Event not found.');
  await EventRegistration.deleteMany({ event: event._id });
  return res.status(200).json({ success: true, message: 'Event deleted.' });
});

export const registerForEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) throw new ApiError(404, 'Event not found.');

  if (event.status !== 'Upcoming' || new Date() > new Date(event.endDate)) {
    throw new ApiError(400, 'Registration is closed for this event.');
  }
  if (new Date() > new Date(event.registrationDeadline)) {
    throw new ApiError(400, 'The registration deadline for this event has passed.');
  }

  const existing = await EventRegistration.findOne({
    event: event._id,
    user: req.user._id,
  });

  if (existing && existing.status === 'Registered') {
    throw new ApiError(409, 'You are already registered for this event.');
  }

  const currentCount = await EventRegistration.countDocuments({
    event: event._id,
    status: 'Registered',
  });

  if (currentCount >= event.capacity) {
    throw new ApiError(409, 'This event has reached full registration capacity.');
  }

  let registration;
  if (existing) {
    existing.status = 'Registered';
    existing.registeredAt = new Date();
    registration = await existing.save();
  } else {
    registration = await EventRegistration.create({
      event: event._id,
      user: req.user._id,
      status: 'Registered',
    });
  }

  await createNotificationsForUsers([req.user._id], {
    type: 'event',
    title: `Registered: ${event.title}`,
    message: `Venue: ${event.venue} · ${new Date(event.startDate).toLocaleDateString('en-IN')}`,
    link: '/events',
    metadata: { eventId: String(event._id) },
  });

  return res.status(201).json({
    success: true,
    message: 'You are registered for this event.',
    data: { registration },
  });
});

export const cancelEventRegistration = asyncHandler(async (req, res) => {
  const registration = await EventRegistration.findOne({
    event: req.params.id,
    user: req.user._id,
    status: 'Registered',
  });

  if (!registration) {
    throw new ApiError(404, 'No active registration found for this event.');
  }

  registration.status = 'Cancelled';
  await registration.save();

  return res.status(200).json({
    success: true,
    message: 'Your event registration has been cancelled.',
  });
});

export const getMyRegistrations = asyncHandler(async (req, res) => {
  const registrations = await EventRegistration.find({
    user: req.user._id,
    status: 'Registered',
  })
    .populate('event')
    .sort({ registeredAt: -1 })
    .lean();

  return res.status(200).json({
    success: true,
    data: { registrations: registrations.filter((r) => r.event) },
  });
});

export const getEventParticipants = asyncHandler(async (req, res) => {
  const participants = await EventRegistration.find({
    event: req.params.id,
    status: 'Registered',
  })
    .populate('user', 'fullName email studentId employeeId role department section')
    .sort({ registeredAt: 1 })
    .lean();

  return res.status(200).json({ success: true, data: { participants } });
});
