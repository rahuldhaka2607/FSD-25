import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CalendarCheck2,
  ClipboardList,
  Clock,
  Megaphone,
  Sparkles,
} from 'lucide-react';
import { api } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import { StatCard } from '@/components/ui/StatCard';
import { ChartCard } from '@/components/ui/ChartCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { DashboardSkeleton } from '@/components/ui/LoadingSkeleton';
import { ErrorState } from '@/components/ui/ErrorState';

function getGreeting() {
  const hour = Number(
    new Intl.DateTimeFormat('en-GB', {
      hour: 'numeric',
      hour12: false,
      timeZone: 'Asia/Kolkata',
    }).format(new Date())
  );
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function AcademicMiniCalendar({ highlightDates = [] }) {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const todayDate = now.getDate();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthLabel = now.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

  const markedDays = new Set(
    highlightDates
      .map((d) => new Date(d))
      .filter((d) => d.getMonth() === month && d.getFullYear() === year)
      .map((d) => d.getDate())
  );

  const cells = [];
  for (let i = 0; i < firstDay; i += 1) cells.push(null);
  for (let day = 1; day <= daysInMonth; day += 1) cells.push(day);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Academic Calendar</CardTitle>
          <CardDescription>{monthLabel}</CardDescription>
        </div>
        <Badge variant="neutral">IST</Badge>
      </CardHeader>
      <CardContent className="pt-4">
        <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-ink-muted mb-2">
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, idx) => (
            <span key={idx}>{d}</span>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-xs">
          {cells.map((day, idx) => {
            if (!day) return <span key={idx} className="h-8" />;
            const isToday = day === todayDate;
            const hasMarker = markedDays.has(day);
            return (
              <div
                key={idx}
                className={
                  isToday
                    ? 'mx-auto flex h-8 w-8 items-center justify-center rounded-lg bg-brand font-semibold text-brand-foreground'
                    : hasMarker
                    ? 'mx-auto flex h-8 w-8 items-center justify-center rounded-lg bg-brand-soft font-semibold text-brand'
                    : 'mx-auto flex h-8 w-8 items-center justify-center rounded-lg text-ink-secondary'
                }
              >
                {day}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

export default function StudentDashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['student-dashboard'],
    queryFn: async () => {
      const res = await api.get('/dashboard/student');
      return res.data.data;
    },
  });

  if (isLoading) return <DashboardSkeleton />;
  if (isError) return <ErrorState onRetry={refetch} />;

  const firstName = user?.fullName?.split(' ')[0] || 'Student';
  const overall = data?.overallAttendance || { percentage: 0, attended: 0, conducted: 0 };
  const subjects = data?.subjectAttendance || [];
  const weekly = data?.weeklyAttendance || [];
  const upcomingAssignments = data?.upcomingAssignments || [];
  const todayTimetable = data?.todayTimetable || [];
  const announcements = data?.recentAnnouncements || [];
  const resources = data?.recentResources || [];
  const events = data?.upcomingEvents || [];

  const teachingClassesToday = todayTimetable.filter((slot) => !slot.isBreak);
  const highlightDates = [
    ...upcomingAssignments.map((a) => a.dueDate),
    ...events.map((e) => e.startDate),
  ];

  return (
    <div className="space-y-6">
      {/* Greeting & Quick Actions */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-heading text-[26px] sm:text-[30px] font-bold tracking-tight text-ink-primary">
            {getGreeting()}, {firstName}
          </h1>
          <p className="mt-1 text-sm sm:text-[15px] text-ink-secondary">
            Here&apos;s what&apos;s happening on campus today.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link to="/attendance">
            <Button variant="outline" size="sm" leftIcon={<CalendarCheck2 className="h-4 w-4" />}>
              View attendance
            </Button>
          </Link>
          <Link to="/assignments">
            <Button size="sm" leftIcon={<ClipboardList className="h-4 w-4" />}>
              Submit assignment
            </Button>
          </Link>
          <Link to="/resources">
            <Button variant="secondary" size="sm" leftIcon={<BookOpen className="h-4 w-4" />}>
              Browse resources
            </Button>
          </Link>
          <Link to="/timetable">
            <Button variant="ghost" size="sm" leftIcon={<Calendar className="h-4 w-4" />}>
              View timetable
            </Button>
          </Link>
        </div>
      </div>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          tone="sage"
          title="Overall Attendance"
          value={`${overall.percentage}%`}
          subtitle={`${overall.attended} of ${overall.conducted} classes attended`}
          trend={overall.isOnTrack ? 'On track' : 'Below goal'}
          icon={CalendarCheck2}
          onClick={() => navigate('/attendance')}
        />
        <StatCard
          tone="blue"
          title="Pending Assignments"
          value={data?.pendingAssignmentsCount ?? 0}
          subtitle={
            upcomingAssignments[0]
              ? `Next: ${upcomingAssignments[0].title}`
              : 'No assignments are due today.'
          }
          icon={ClipboardList}
          onClick={() => navigate('/assignments')}
        />
        <StatCard
          tone="lavender"
          title="Today's Classes"
          value={teachingClassesToday.length}
          subtitle={
            teachingClassesToday[0]
              ? `${data?.todayDay} · Starts ${teachingClassesToday[0].startTime}`
              : `${data?.todayDay || 'Today'} · No classes scheduled`
          }
          icon={Clock}
          onClick={() => navigate('/timetable')}
        />
        <StatCard
          tone="peach"
          title="Upcoming Events"
          value={events.length}
          subtitle={events[0] ? events[0].title : 'Explore upcoming campus events.'}
          icon={Sparkles}
          onClick={() => navigate('/events')}
        />
      </div>

      {/* Charts & Subject Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <ChartCard
          title="Weekly Attendance Trend"
          description="Daily attendance percentage across recent academic sessions"
          className="lg:col-span-2"
          action={
            <Link to="/attendance" className="text-xs font-semibold text-brand hover:underline">
              Calculator
            </Link>
          }
        >
          {weekly.length === 0 ? (
            <p className="py-12 text-center text-sm text-ink-secondary">
              Attendance trend data will appear once sessions are recorded.
            </p>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={weekly} margin={{ top: 10, right: 10, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="campusAttendanceFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#256D60" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#256D60" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--divider-color)" />
                  <XAxis dataKey="date" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--bg-card)',
                      borderColor: 'var(--border-color)',
                      borderRadius: '10px',
                      color: 'var(--text-primary)',
                      fontSize: '12px',
                    }}
                    formatter={(val) => [`${val}%`, 'Attendance']}
                  />
                  <Area
                    type="monotone"
                    dataKey="percentage"
                    stroke="var(--brand-primary)"
                    strokeWidth={2.2}
                    fill="url(#campusAttendanceFill)"
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Subject Attendance</CardTitle>
              <CardDescription>Goal target: {overall.targetPercent || 75}%</CardDescription>
            </div>
            <Link to="/attendance" className="text-xs font-semibold text-brand hover:underline">
              Details
            </Link>
          </CardHeader>
          <CardContent className="space-y-3.5 pt-4">
            {subjects.length === 0 ? (
              <p className="text-sm text-ink-secondary">No enrolled subjects found.</p>
            ) : (
              subjects.map((sub) => (
                <div key={sub.subjectId}>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="truncate font-medium text-ink-primary">{sub.subjectName}</span>
                    <span
                      className={
                        sub.isOnTrack
                          ? 'shrink-0 font-semibold text-status-success'
                          : 'shrink-0 font-semibold text-status-warning'
                      }
                    >
                      {sub.percentage}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface-secondary">
                    <div
                      className={
                        sub.isOnTrack
                          ? 'h-full rounded-full bg-brand transition-all'
                          : 'h-full rounded-full bg-status-warning transition-all'
                      }
                      style={{ width: `${Math.min(100, sub.percentage)}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Deadlines, Timetable & Calendar */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Upcoming Deadlines</CardTitle>
              <CardDescription>Assignments requiring submission</CardDescription>
            </div>
            <Link to="/assignments" className="text-xs font-semibold text-brand hover:underline">
              View all
            </Link>
          </CardHeader>
          <CardContent className="space-y-3 pt-4">
            {upcomingAssignments.length === 0 ? (
              <p className="text-sm text-ink-secondary">No assignments are due today.</p>
            ) : (
              upcomingAssignments.map((item) => (
                <Link
                  key={item._id}
                  to="/assignments"
                  className="block rounded-control border border-line-divider bg-surface-secondary/45 p-3 hover:border-brand/40 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-ink-primary">{item.title}</p>
                    <Badge variant={item.computedStatus === 'Overdue' ? 'error' : 'warning'}>
                      {item.computedStatus}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-ink-muted">
                    {item.subject?.name} · Due{' '}
                    {new Date(item.dueDate).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                    })}
                  </p>
                </Link>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Today&apos;s Timetable</CardTitle>
              <CardDescription>{data?.todayDay} schedule</CardDescription>
            </div>
            <Link to="/timetable" className="text-xs font-semibold text-brand hover:underline">
              Full week
            </Link>
          </CardHeader>
          <CardContent className="space-y-2.5 pt-4">
            {todayTimetable.length === 0 ? (
              <p className="text-sm text-ink-secondary">No classes scheduled for today.</p>
            ) : (
              todayTimetable.map((slot) => (
                <div
                  key={slot._id}
                  className="flex items-center justify-between gap-3 rounded-control border border-line-divider px-3 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-ink-primary">
                      {slot.isBreak ? slot.breakLabel || 'Break' : slot.subject?.name}
                    </p>
                    <p className="mt-0.5 text-ink-muted">
                      {slot.startTime} – {slot.endTime}
                      {slot.room ? ` · ${slot.room}` : ''}
                    </p>
                  </div>
                  {!slot.isBreak && slot.faculty?.fullName && (
                    <span className="shrink-0 text-ink-secondary">{slot.faculty.fullName}</span>
                  )}
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <AcademicMiniCalendar highlightDates={highlightDates} />
      </div>

      {/* Announcements, Recent Materials & Campus Events */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Megaphone className="h-4 w-4 text-brand" />
              <span>Recent Announcements</span>
            </CardTitle>
            <Link to="/announcements" className="text-xs font-semibold text-brand hover:underline">
              All
            </Link>
          </CardHeader>
          <CardContent className="space-y-3 pt-4">
            {announcements.length === 0 ? (
              <p className="text-sm text-ink-secondary">
                New updates from your department will appear here.
              </p>
            ) : (
              announcements.map((an) => (
                <Link
                  key={an._id}
                  to="/announcements"
                  className="block rounded-control border border-line-divider p-3 hover:bg-surface-secondary/50 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-semibold text-ink-primary">{an.title}</p>
                    {an.isImportant && <Badge variant="warning">Important</Badge>}
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-ink-secondary">{an.body}</p>
                </Link>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-brand" />
              <span>Recent Study Materials</span>
            </CardTitle>
            <Link to="/resources" className="text-xs font-semibold text-brand hover:underline">
              Library
            </Link>
          </CardHeader>
          <CardContent className="space-y-2.5 pt-4">
            {resources.length === 0 ? (
              <p className="text-sm text-ink-secondary">No study materials uploaded yet.</p>
            ) : (
              resources.map((res) => (
                <Link
                  key={res._id}
                  to="/resources"
                  className="flex items-center justify-between gap-3 rounded-control border border-line-divider p-3 hover:bg-surface-secondary/50 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink-primary">{res.title}</p>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      {res.subject?.code} · {res.category}
                    </p>
                  </div>
                  <Badge variant="neutral">{res.fileType}</Badge>
                </Link>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-brand" />
              <span>Upcoming Campus Events</span>
            </CardTitle>
            <Link to="/events" className="text-xs font-semibold text-brand hover:underline">
              Explore
            </Link>
          </CardHeader>
          <CardContent className="space-y-3 pt-4">
            {events.length === 0 ? (
              <p className="text-sm text-ink-secondary">Explore upcoming campus events.</p>
            ) : (
              events.map((ev) => (
                <Link
                  key={ev._id}
                  to="/events"
                  className="flex items-center justify-between gap-3 rounded-control border border-line-divider p-3 hover:bg-surface-secondary/50 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink-primary">{ev.title}</p>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      {new Date(ev.startDate).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                      })}{' '}
                      · {ev.venue}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-ink-muted" />
                </Link>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
