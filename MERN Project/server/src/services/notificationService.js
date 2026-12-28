import { Notification } from '../models/Notification.js';
import { User } from '../models/User.js';

const TYPE_PREF_MAP = {
  assignment: 'assignments',
  grade: 'assignments',
  attendance: 'attendance',
  announcement: 'announcements',
  event: 'events',
  timetable: 'timetable',
  resource: 'assignments',
};

export async function createNotificationsForUsers(
  recipientIds = [],
  { type = 'system', title, message, link = '/notifications', metadata = {} }
) {
  if (!recipientIds.length) return [];

  const uniqueIds = [...new Set(recipientIds.map((id) => String(id)))];
  const users = await User.find({ _id: { $in: uniqueIds }, status: 'active' })
    .select('_id notificationPreferences')
    .lean();

  const prefKey = TYPE_PREF_MAP[type];
  const eligible = users.filter((u) => {
    if (!prefKey || !u.notificationPreferences) return true;
    return u.notificationPreferences[prefKey] !== false;
  });

  if (!eligible.length) return [];

  const docs = eligible.map((u) => ({
    recipient: u._id,
    type,
    title,
    message,
    link,
    metadata,
  }));

  return Notification.insertMany(docs);
}
