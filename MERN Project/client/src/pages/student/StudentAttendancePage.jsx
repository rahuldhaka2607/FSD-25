import { useMemo, useState } from 'react';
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
import { Calculator, CalendarCheck2, CheckCircle2, ChevronLeft, ChevronRight, XCircle } from 'lucide-react';
import { api } from '@/services/api';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatCard } from '@/components/ui/StatCard';
import { ChartCard } from '@/components/ui/ChartCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { DataTable } from '@/components/ui/DataTable';
import { Input } from '@/components/forms/Input';
import { Select } from '@/components/forms/Select';
import { DashboardSkeleton } from '@/components/ui/LoadingSkeleton';
import { ErrorState } from '@/components/ui/ErrorState';
import { computeAttendanceProjection } from '@/utils/attendanceCalculator';

export default function StudentAttendancePage() {
  const [targetPercent, setTargetPercent] = useState(75);
  const [selectedSubjectId, setSelectedSubjectId] = useState('overall');
  const [futureAttend, setFutureAttend] = useState(3);
  const [futureMiss, setFutureMiss] = useState(2);
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['student-attendance', targetPercent],
    queryFn: async () => {
      const res = await api.get('/attendance/my-summary', {
        params: { target: targetPercent },
      });
      return res.data.data;
    },
  });

  const overall = useMemo(
    () =>
      data?.overall || {
        attended: 0,
        conducted: 0,
        missed: 0,
        leaveCount: 0,
        percentage: 0,
        statusMessage: '',
      },
    [data]
  );
  const subjects = useMemo(() => data?.subjects || [], [data]);
  const trend = useMemo(() => data?.trend || [], [data]);
  const history = useMemo(() => data?.history || [], [data]);

  const activeSubject =
    selectedSubjectId === 'overall'
      ? {
          subjectName: 'Overall Semester Attendance',
          attended: overall.attended,
          conducted: overall.conducted,
        }
      : subjects.find((s) => s.subjectId === selectedSubjectId) || {
          subjectName: 'Overall Semester Attendance',
          attended: overall.attended,
          conducted: overall.conducted,
        };

  const projection = useMemo(
    () =>
      computeAttendanceProjection({
        attended: activeSubject.attended,
        conducted: activeSubject.conducted,
        targetPercent,
        futureAttend,
        futureMiss,
      }),
    [activeSubject.attended, activeSubject.conducted, targetPercent, futureAttend, futureMiss]
  );

  const dayStatusMap = useMemo(() => {
    const map = new Map();
    for (const rec of history) {
      if (!map.has(rec.dateKey)) {
        map.set(rec.dateKey, { present: 0, absent: 0, leave: 0 });
      }
      const entry = map.get(rec.dateKey);
      if (rec.status === 'Present') entry.present += 1;
      else if (rec.status === 'Leave') entry.leave += 1;
      else entry.absent += 1;
    }
    return map;
  }, [history]);

  if (isLoading) return <DashboardSkeleton />;
  if (isError) return <ErrorState onRetry={refetch} />;

  const year = calendarMonth.getFullYear();
  const month = calendarMonth.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const calendarCells = [];
  for (let i = 0; i < firstDay; i += 1) calendarCells.push(null);
  for (let d = 1; d <= daysInMonth; d += 1) calendarCells.push(d);

  const columns = [
    {
      key: 'dateKey',
      label: 'Date',
      render: (r) => <span className="font-medium">{r.dateKey}</span>,
    },
    {
      key: 'subject',
      label: 'Subject',
      render: (r) => (
        <div>
          <p className="font-medium text-ink-primary">{r.subject?.name}</p>
          <p className="text-xs text-ink-muted">{r.subject?.code}</p>
        </div>
      ),
    },
    {
      key: 'period',
      label: 'Period',
      render: (r) => `Period ${r.period}`,
    },
    {
      key: 'status',
      label: 'Status',
      render: (r) => (
        <Badge
          variant={
            r.status === 'Present' ? 'success' : r.status === 'Leave' ? 'warning' : 'error'
          }
          dot
        >
          {r.status}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Attendance"
        subtitle="Track your class attendance, subject standing, and attendance goal projections."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          tone="sage"
          title="Overall Attendance"
          value={`${overall.percentage}%`}
          subtitle={overall.isOnTrack ? 'On track for target' : 'Needs focus'}
          icon={CalendarCheck2}
        />
        <StatCard
          tone="blue"
          title="Classes Conducted"
          value={overall.conducted}
          subtitle="Total recorded sessions"
          icon={CalendarCheck2}
        />
        <StatCard
          tone="lavender"
          title="Classes Attended"
          value={overall.attended}
          subtitle={`${overall.leaveCount || 0} on leave`}
          icon={CheckCircle2}
        />
        <StatCard
          tone="peach"
          title="Classes Missed"
          value={overall.missed}
          subtitle={`Goal: ${targetPercent}%`}
          icon={XCircle}
        />
      </div>

      {/* Attendance Target Calculator & Trend */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calculator className="h-5 w-5 text-brand" aria-hidden="true" />
              <span>Attendance Target Calculator</span>
            </CardTitle>
            <CardDescription>
              Simulate upcoming attendance against your goal threshold.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Select
              label="Calculate for"
              value={selectedSubjectId}
              onChange={(e) => setSelectedSubjectId(e.target.value)}
              options={[
                { value: 'overall', label: 'Overall Semester Attendance' },
                ...subjects.map((s) => ({
                  value: s.subjectId,
                  label: `${s.subjectName} (${s.percentage}%)`,
                })),
              ]}
            />

            <div>
              <div className="flex items-center justify-between text-sm">
                <label htmlFor="target-slider" className="font-medium text-ink-primary">
                  Target percentage
                </label>
                <span className="font-heading font-bold text-brand">{targetPercent}%</span>
              </div>
              <input
                id="target-slider"
                type="range"
                min={50}
                max={95}
                step={1}
                value={targetPercent}
                onChange={(e) => setTargetPercent(Number(e.target.value))}
                className="mt-2 w-full accent-[var(--brand-primary)]"
              />
            </div>

            <div className="rounded-control border border-brand/20 bg-brand-soft/60 p-4 text-sm">
              <p className="font-semibold text-ink-primary">
                Current standing: {projection.currentPct}% ({projection.attended}/
                {projection.conducted})
              </p>
              <p className="mt-1 text-xs text-ink-secondary">
                {projection.conducted === 0
                  ? 'No classes have been recorded yet.'
                  : projection.isOnTrack
                  ? projection.safeToMiss > 0
                    ? `You're maintaining a healthy attendance record. You can miss up to ${projection.safeToMiss} ${projection.safeToMiss === 1 ? 'class' : 'classes'} while maintaining ${targetPercent}%.`
                    : `Your attendance is on track at ${targetPercent}%.`
                  : projection.canReachTarget
                  ? `Attend the next ${projection.classesNeeded} ${projection.classesNeeded === 1 ? 'class' : 'classes'} to reach your ${targetPercent}% attendance goal.`
                  : `Mathematically unable to reach ${targetPercent}% once classes are missed.`}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Input
                  label="If I attend next"
                  type="number"
                  min={0}
                  max={50}
                  value={futureAttend}
                  onChange={(e) => setFutureAttend(Math.max(0, Number(e.target.value) || 0))}
                />
                <p className="text-xs text-status-success font-medium">
                  Projected: {projection.afterAttendPct}%
                </p>
              </div>
              <div className="space-y-1.5">
                <Input
                  label="If I miss next"
                  type="number"
                  min={0}
                  max={50}
                  value={futureMiss}
                  onChange={(e) => setFutureMiss(Math.max(0, Number(e.target.value) || 0))}
                />
                <p className="text-xs text-status-warning font-medium">
                  Projected: {projection.afterMissPct}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <ChartCard
          title="Daily Attendance Trend"
          description="Percentage present across recent class dates"
          className="lg:col-span-7"
        >
          {trend.length === 0 ? (
            <p className="py-16 text-center text-sm text-ink-secondary">
              No attendance sessions recorded yet.
            </p>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={trend} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--divider-color)" />
                  <XAxis
                    dataKey="dateKey"
                    tickFormatter={(v) => v.slice(5)}
                    tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  />
                  <YAxis domain={[0, 100]} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--bg-card)',
                      borderColor: 'var(--border-color)',
                      borderRadius: '10px',
                      color: 'var(--text-primary)',
                      fontSize: '12px',
                    }}
                    formatter={(val) => [`${val}%`, 'Present']}
                  />
                  <Bar
                    dataKey="percentage"
                    fill="var(--brand-primary)"
                    radius={[6, 6, 0, 0]}
                    isAnimationActive={false}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>
      </div>

      {/* Subject-wise Breakdown & Monthly Calendar */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Subject-wise Attendance</CardTitle>
            <CardDescription>Conducted, attended, and target guidance per course</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 pt-4">
            {subjects.map((sub) => (
              <div
                key={sub.subjectId}
                className="rounded-control border border-line-divider bg-surface-secondary/40 p-4 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-heading text-sm font-semibold text-ink-primary">
                      {sub.subjectName}
                    </p>
                    <p className="text-xs text-ink-muted">
                      {sub.subjectCode} · {sub.attended}/{sub.conducted} attended
                    </p>
                  </div>
                  <Badge variant={sub.isOnTrack ? 'success' : 'warning'}>
                    {sub.percentage}%
                  </Badge>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-surface">
                  <div
                    className={sub.isOnTrack ? 'h-full bg-brand' : 'h-full bg-status-warning'}
                    style={{ width: `${Math.min(100, sub.percentage)}%` }}
                  />
                </div>
                <p className="text-xs text-ink-secondary">{sub.statusMessage}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Monthly Attendance Calendar</CardTitle>
              <CardDescription>
                {calendarMonth.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
              </CardDescription>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Previous month"
                onClick={() => setCalendarMonth(new Date(year, month - 1, 1))}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line text-ink-secondary hover:bg-surface-secondary"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Next month"
                onClick={() => setCalendarMonth(new Date(year, month + 1, 1))}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line text-ink-secondary hover:bg-surface-secondary"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-ink-muted mb-2">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                <span key={i}>{d}</span>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1.5 text-center text-xs">
              {calendarCells.map((day, idx) => {
                if (!day) return <span key={idx} className="h-9" />;
                const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                const stat = dayStatusMap.get(dateKey);
                let cellStyle = 'bg-surface-secondary/40 text-ink-secondary';
                if (stat) {
                  if (stat.absent > 0 && stat.present === 0) {
                    cellStyle = 'bg-[var(--status-error-soft)] text-status-error font-semibold';
                  } else if (stat.absent > 0 || stat.leave > 0) {
                    cellStyle = 'bg-[var(--status-warning-soft)] text-status-warning font-semibold';
                  } else {
                    cellStyle = 'bg-[var(--status-success-soft)] text-status-success font-semibold';
                  }
                }
                return (
                  <div
                    key={idx}
                    title={
                      stat
                        ? `${dateKey}: ${stat.present} present, ${stat.absent} absent, ${stat.leave} leave`
                        : dateKey
                    }
                    className={`flex h-9 items-center justify-center rounded-lg ${cellStyle}`}
                  >
                    {day}
                  </div>
                );
              })}
            </div>
            <div className="mt-4 flex flex-wrap gap-3 text-[11px] text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-status-success" /> All present
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-status-warning" /> Partial / Leave
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-status-error" /> Absent
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Attendance History Table */}
      <div className="space-y-3">
        <h2 className="font-heading text-lg font-semibold text-ink-primary">
          Attendance History
        </h2>
        <DataTable
          columns={columns}
          data={history}
          emptyTitle="No attendance history yet"
          emptyDescription="Once your faculty marks class attendance, records will appear here."
        />
      </div>
    </div>
  );
}
