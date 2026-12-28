import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  BookOpen,
  CalendarCheck2,
  ClipboardCheck,
  Clock,
  Plus,
  Users,
} from 'lucide-react';
import { api } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import { StatCard } from '@/components/ui/StatCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { DashboardSkeleton } from '@/components/ui/LoadingSkeleton';
import { ErrorState } from '@/components/ui/ErrorState';

export default function FacultyDashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['faculty-dashboard'],
    queryFn: async () => {
      const res = await api.get('/dashboard/faculty');
      return res.data.data;
    },
  });

  if (isLoading) return <DashboardSkeleton />;
  if (isError) return <ErrorState onRetry={refetch} />;

  const classes = data?.assignedClasses || [];
  const todayClasses = data?.todayClasses || [];
  const recentAssignments = data?.recentAssignments || [];
  const recentSessions = data?.recentSessions || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-heading text-[26px] sm:text-[30px] font-bold tracking-tight text-ink-primary">
            Welcome back, {user?.fullName}
          </h1>
          <p className="mt-1 text-sm sm:text-[15px] text-ink-secondary">
            Manage your assigned sections, attendance sessions, and coursework evaluations.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link to="/faculty/attendance">
            <Button size="sm" leftIcon={<CalendarCheck2 className="h-4 w-4" />}>
              Mark attendance
            </Button>
          </Link>
          <Link to="/faculty/assignments">
            <Button variant="secondary" size="sm" leftIcon={<Plus className="h-4 w-4" />}>
              New assignment
            </Button>
          </Link>
          <Link to="/faculty/resources">
            <Button variant="outline" size="sm" leftIcon={<BookOpen className="h-4 w-4" />}>
              Upload material
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          tone="sage"
          title="Assigned Classes"
          value={classes.length}
          subtitle="Subject-section allocations"
          icon={BookOpen}
          onClick={() => navigate('/faculty/students')}
        />
        <StatCard
          tone="blue"
          title="Today's Lectures"
          value={todayClasses.length}
          subtitle={data?.todayDay || 'Today'}
          icon={Clock}
          onClick={() => navigate('/timetable')}
        />
        <StatCard
          tone="lavender"
          title="Enrolled Students"
          value={data?.totalStudents ?? 0}
          subtitle="Across your sections"
          icon={Users}
          onClick={() => navigate('/faculty/students')}
        />
        <StatCard
          tone="amber"
          title="Pending Evaluations"
          value={data?.pendingEvaluations ?? 0}
          subtitle="Submissions awaiting review"
          icon={ClipboardCheck}
          onClick={() => navigate('/faculty/assignments')}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Assigned Subjects & Sections</CardTitle>
              <CardDescription>Classes currently allocated to you</CardDescription>
            </div>
            <Link to="/faculty/attendance" className="text-xs font-semibold text-brand hover:underline">
              Take attendance
            </Link>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2 pt-4">
            {classes.length === 0 ? (
              <p className="text-sm text-ink-secondary">No subjects allocated yet.</p>
            ) : (
              classes.map((item) => (
                <div
                  key={item._id}
                  className="rounded-control border border-line-divider bg-surface-secondary/50 p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-heading text-sm font-semibold text-ink-primary">
                        {item.subject?.name}
                      </p>
                      <p className="mt-0.5 text-xs text-ink-muted">
                        {item.subject?.code} · {item.semester?.label}
                      </p>
                    </div>
                    <Badge variant="primary">{item.section?.name}</Badge>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Today&apos;s Classes</CardTitle>
            <CardDescription>{data?.todayDay}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5 pt-4">
            {todayClasses.length === 0 ? (
              <p className="text-sm text-ink-secondary">No scheduled periods today.</p>
            ) : (
              todayClasses.map((slot) => (
                <div
                  key={slot._id}
                  className="flex items-center justify-between gap-2 rounded-control border border-line-divider px-3.5 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-ink-primary">{slot.subject?.name}</p>
                    <p className="text-ink-muted">
                      {slot.startTime}–{slot.endTime} · {slot.room || 'Classroom'}
                    </p>
                  </div>
                  <Badge variant="neutral">{slot.section?.name}</Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Attendance Sessions</CardTitle>
            <Link to="/faculty/attendance" className="text-xs font-semibold text-brand hover:underline">
              Manage
            </Link>
          </CardHeader>
          <CardContent className="space-y-2.5 pt-4">
            {recentSessions.length === 0 ? (
              <p className="text-sm text-ink-secondary">No sessions marked recently.</p>
            ) : (
              recentSessions.map((s) => (
                <div
                  key={s._id}
                  className="flex items-center justify-between gap-3 rounded-control border border-line-divider p-3 text-xs"
                >
                  <div>
                    <p className="font-semibold text-ink-primary">
                      {s.subject?.name} ({s.section?.name})
                    </p>
                    <p className="text-ink-muted">
                      {s.dateKey} · Period {s.period}
                    </p>
                  </div>
                  <Badge variant="success">
                    {s.presentCount}/{s.totalCount} Present
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Published Assignments</CardTitle>
            <Link to="/faculty/assignments" className="text-xs font-semibold text-brand hover:underline">
              Grade work
            </Link>
          </CardHeader>
          <CardContent className="space-y-2.5 pt-4">
            {recentAssignments.length === 0 ? (
              <p className="text-sm text-ink-secondary">No assignments published yet.</p>
            ) : (
              recentAssignments.map((a) => (
                <div
                  key={a._id}
                  className="flex items-center justify-between gap-3 rounded-control border border-line-divider p-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-ink-primary">{a.title}</p>
                    <p className="text-ink-muted">
                      {a.subject?.code} · {a.section?.name} · Due{' '}
                      {new Date(a.dueDate).toLocaleDateString('en-IN')}
                    </p>
                  </div>
                  <Badge variant="neutral">{a.maxMarks} pts</Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
