import {
  Bell,
  Bookmark,
  BookOpen,
  Calendar,
  CalendarCheck2,
  ClipboardList,
  FileBarChart2,
  FolderKanban,
  LayoutDashboard,
  Megaphone,
  Settings,
  Sliders,
  Sparkles,
  UserCheck,
  UserCircle2,
  Users,
} from 'lucide-react';

export const roleNavigation = {
  student: [
    {
      group: 'Academic',
      items: [
        { label: 'Overview', to: '/dashboard', icon: LayoutDashboard },
        { label: 'Attendance', to: '/attendance', icon: CalendarCheck2 },
        { label: 'Assignments', to: '/assignments', icon: ClipboardList },
        { label: 'Study Resources', to: '/resources', icon: BookOpen },
        { label: 'Timetable', to: '/timetable', icon: Calendar },
      ],
    },
    {
      group: 'Campus',
      items: [
        { label: 'Campus Events', to: '/events', icon: Sparkles },
        { label: 'Announcements', to: '/announcements', icon: Megaphone },
        { label: 'Notifications', to: '/notifications', icon: Bell, badgeKey: 'unreadNotifications' },
        { label: 'Bookmarks', to: '/bookmarks', icon: Bookmark },
      ],
    },
    {
      group: 'Account',
      items: [
        { label: 'Profile', to: '/profile', icon: UserCircle2 },
        { label: 'Settings', to: '/settings', icon: Settings },
      ],
    },
  ],
  faculty: [
    {
      group: 'Teaching',
      items: [
        { label: 'Overview', to: '/faculty', icon: LayoutDashboard },
        { label: 'Attendance', to: '/faculty/attendance', icon: CalendarCheck2 },
        { label: 'Assignments', to: '/faculty/assignments', icon: ClipboardList },
        { label: 'Study Resources', to: '/faculty/resources', icon: BookOpen },
        { label: 'Students & Reports', to: '/faculty/students', icon: Users },
        { label: 'Timetable', to: '/timetable', icon: Calendar },
      ],
    },
    {
      group: 'Campus',
      items: [
        { label: 'Announcements', to: '/announcements', icon: Megaphone },
        { label: 'Campus Events', to: '/events', icon: Sparkles },
        { label: 'Notifications', to: '/notifications', icon: Bell, badgeKey: 'unreadNotifications' },
        { label: 'Bookmarks', to: '/bookmarks', icon: Bookmark },
      ],
    },
    {
      group: 'Account',
      items: [
        { label: 'Profile', to: '/profile', icon: UserCircle2 },
        { label: 'Settings', to: '/settings', icon: Settings },
      ],
    },
  ],
  admin: [
    {
      group: 'Administration',
      items: [
        { label: 'Overview', to: '/admin', icon: LayoutDashboard },
        { label: 'Users & Approvals', to: '/admin/users', icon: UserCheck },
        { label: 'Academic Setup', to: '/admin/academics', icon: FolderKanban },
        { label: 'Timetable', to: '/admin/timetable', icon: Calendar },
        { label: 'Events', to: '/admin/events', icon: Sparkles },
        { label: 'Announcements', to: '/admin/announcements', icon: Megaphone },
        { label: 'Reports & Logs', to: '/admin/reports', icon: FileBarChart2 },
        { label: 'System Preferences', to: '/admin/settings', icon: Sliders },
      ],
    },
    {
      group: 'Account',
      items: [
        { label: 'Notifications', to: '/notifications', icon: Bell, badgeKey: 'unreadNotifications' },
        { label: 'Profile', to: '/profile', icon: UserCircle2 },
        { label: 'Settings', to: '/settings', icon: Settings },
      ],
    },
  ],
};

export function getPageTitleFromPath(pathname) {
  const map = {
    '/dashboard': 'Overview',
    '/attendance': 'Attendance',
    '/assignments': 'Assignments',
    '/resources': 'Study Resources',
    '/timetable': 'Timetable',
    '/events': 'Campus Events',
    '/announcements': 'Announcements',
    '/notifications': 'Notifications',
    '/bookmarks': 'Bookmarks',
    '/profile': 'Profile',
    '/settings': 'Settings',
    '/faculty': 'Faculty Overview',
    '/faculty/attendance': 'Attendance Management',
    '/faculty/assignments': 'Faculty Assignments',
    '/faculty/resources': 'Upload Study Resources',
    '/faculty/students': 'Students & Performance',
    '/admin': 'Admin Control Panel',
    '/admin/users': 'Users & Approvals',
    '/admin/academics': 'Academic Structure',
    '/admin/timetable': 'Timetable Administration',
    '/admin/events': 'Event Management',
    '/admin/announcements': 'Announcement Administration',
    '/admin/reports': 'Reports & Activity Logs',
    '/admin/settings': 'System Preferences',
  };
  return map[pathname] || 'Workspace';
}
