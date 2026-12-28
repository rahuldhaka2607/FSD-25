import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  BookOpen,
  CalendarCheck2,
  GraduationCap,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react';
import { api } from '@/services/api';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatCard } from '@/components/ui/StatCard';
import { ChartCard } from '@/components/ui/ChartCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { DashboardSkeleton } from '@/components/ui/LoadingSkeleton';
import { ErrorState } from '@/components/ui/ErrorState';

export default function AdminDashboardPage() {
  const navigate = useNavigate();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin-overview'],
    queryFn: async () => {
      const [overviewRes, reportsRes] = await Promise.all([
        api.get('/admin/overview'),
        api.get('/admin/reports'),
      ]);
      return {
        ...overviewRes.data.data,
        reports: reportsRes.data.data,
      };
    },
  });

  if (isLoading) return <DashboardSkeleton />;
  if (isError) return <ErrorState onRetry={refetch} />;

  const metrics = data?.metrics || {};
  const recentLogs = data?.recentLogs || [];
  const enrollmentsBySubject = data?.reports?.enrollmentsBySubject || [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Control Panel"
        subtitle="Institution-wide metrics, user governance, academic setup, and activity audit logs."
        actions={
          <div className="flex flex-wrap gap-2">
            <Link to="/admin/users">
              <Button size="sm" leftIcon={<UserCheck className="h-4 w-4" />}>
                Manage users
              </Button>
            </Link>
            <Link to="/admin/timetable">
              <Button variant="outline" size="sm">
                Timetable
              </Button>
            </Link>
            <Link to="/admin/reports">
              <Button variant="secondary" size="sm">
                Reports & CSV
              </Button>
            </Link>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard
          tone="sage"
          title="Students"
          value={metrics.totalStudents ?? 0}
          subtitle="Active accounts"
          icon={GraduationCap}
          onClick={() => navigate('/admin/users')}
        />
        <StatCard
          tone="blue"
          title="Faculty"
          value={metrics.totalFaculty ?? 0}
          subtitle={`${metrics.pendingFaculty ?? 0} pending approval`}
          icon={Users}
          onClick={() => navigate('/admin/users')}
        />
        <StatCard
          tone="amber"
          title="Approvals"
          value={metrics.pendingFaculty ?? 0}
          subtitle="Awaiting review"
          icon={UserCheck}
          onClick={() => navigate('/admin/users')}
        />
        <StatCard
          tone="lavender"
          title="Subjects"
          value={metrics.activeSubjects ?? 0}
          subtitle="Active courses"
          icon={BookOpen}
          onClick={() => navigate('/admin/academics')}
        />
        <StatCard
          tone="peach"
          title="Active Events"
          value={metrics.activeEvents ?? 0}
          subtitle="Upcoming schedule"
          icon={Sparkles}
          onClick={() => navigate('/admin/events')}
        />
        <StatCard
          tone="sage"
          title="Attendance"
          value={`${metrics.overallAttendance ?? 0}%`}
          subtitle="Campus average"
          icon={CalendarCheck2}
          onClick={() => navigate('/admin/reports')}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <ChartCard
          title="Subject Enrolment Distribution"
          description="Active student enrolments across subjects"
          className="lg:col-span-7"
        >
          {enrollmentsBySubject.length === 0 ? (
            <p className="py-12 text-center text-sm text-ink-secondary">
              No subject enrolments recorded yet.
            </p>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={enrollmentsBySubject} margin={{ top: 10, right: 10, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--divider-color)" />
                  <XAxis dataKey="subjectCode" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
                  <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--bg-card)',
                      borderColor: 'var(--border-color)',
                      borderRadius: '10px',
                      color: 'var(--text-primary)',
                      fontSize: '12px',
                    }}
                  />
                  <Bar
                    dataKey="enrolledCount"
                    name="Enrolled Students"
                    fill="var(--brand-primary)"
                    radius={[6, 6, 0, 0]}
                    isAnimationActive={false}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>

        <Card className="lg:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-brand" />
                <span>Recent Activities</span>
              </CardTitle>
              <CardDescription>Latest audit entries across CampusPlus</CardDescription>
            </div>
            <Link to="/admin/reports" className="text-xs font-semibold text-brand hover:underline">
              All logs
            </Link>
          </CardHeader>
          <CardContent className="space-y-2.5 pt-4">
            {recentLogs.length === 0 ? (
              <p className="text-sm text-ink-secondary">No recent activities logged.</p>
            ) : (
              recentLogs.slice(0, 7).map((log) => (
                <div
                  key={log._id}
                  className="rounded-control border border-line-divider bg-surface-secondary/35 p-3 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-ink-primary">{log.actorName}</span>
                    <Badge variant="neutral" className="capitalize">
                      {log.actorRole}
                    </Badge>
                  </div>
                  <p className="mt-1 text-ink-secondary">{log.summary}</p>
                  <p className="mt-1 text-[11px] text-ink-muted">
                    {new Date(log.createdAt).toLocaleString('en-IN', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
