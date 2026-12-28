import { useEffect, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCheck, Download, Save } from 'lucide-react';
import { api } from '@/services/api';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Select } from '@/components/forms/Select';
import { Input } from '@/components/forms/Input';
import { DatePicker } from '@/components/forms/DatePicker';
import { SearchBar } from '@/components/ui/SearchBar';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { CardSkeleton } from '@/components/ui/LoadingSkeleton';
import { useToast } from '@/contexts/ToastContext';
import { cn } from '@/utils/cn';

function todayIST() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
}

export default function FacultyAttendancePage() {
  const [selectedAssignmentId, setSelectedAssignmentId] = useState('');
  const [dateKey, setDateKey] = useState(todayIST);
  const [period, setPeriod] = useState(1);
  const [topic, setTopic] = useState('');
  const [search, setSearch] = useState('');
  const [marks, setMarks] = useState({});
  const [saving, setSaving] = useState(false);

  const toast = useToast();
  const queryClient = useQueryClient();

  const { data: allocationsData, isLoading: allocLoading } = useQuery({
    queryKey: ['faculty-allocations'],
    queryFn: async () => {
      const res = await api.get('/academics/faculty-assignments');
      return res.data.data.assignments;
    },
  });

  const allocations = useMemo(() => allocationsData || [], [allocationsData]);

  useEffect(() => {
    if (!selectedAssignmentId && allocations.length > 0) {
      setSelectedAssignmentId(allocations[0]._id);
    }
  }, [allocations, selectedAssignmentId]);

  const activeAlloc = useMemo(
    () => allocations.find((a) => a._id === selectedAssignmentId) || null,
    [allocations, selectedAssignmentId]
  );

  const { data: rosterData, isFetching: rosterLoading } = useQuery({
    queryKey: [
      'attendance-roster',
      activeAlloc?.subject?._id,
      activeAlloc?.section?._id,
      dateKey,
      period,
    ],
    enabled: Boolean(activeAlloc?.subject?._id && activeAlloc?.section?._id),
    queryFn: async () => {
      const res = await api.get('/attendance/roster', {
        params: {
          subjectId: activeAlloc.subject._id,
          sectionId: activeAlloc.section._id,
          dateKey,
          period,
        },
      });
      return res.data.data;
    },
  });

  const { data: pastSessions } = useQuery({
    queryKey: ['faculty-sessions'],
    queryFn: async () => {
      const res = await api.get('/attendance/sessions');
      return res.data.data.sessions;
    },
  });

  useEffect(() => {
    if (!rosterData) return;
    setTopic(rosterData.session?.topic || '');
    const map = {};
    for (const st of rosterData.students || []) {
      map[st._id] = st.status || 'Present';
    }
    setMarks(map);
  }, [rosterData]);

  const students = useMemo(() => rosterData?.students || [], [rosterData]);
  const visibleStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (s) =>
        s.fullName.toLowerCase().includes(q) ||
        (s.studentId || '').toLowerCase().includes(q)
    );
  }, [students, search]);

  const markAllPresent = () => {
    const next = {};
    for (const st of students) next[st._id] = 'Present';
    setMarks(next);
  };

  const handleSave = async () => {
    if (!activeAlloc || students.length === 0) return;
    setSaving(true);
    try {
      const records = students.map((s) => ({
        studentId: s._id,
        status: marks[s._id] || 'Present',
      }));
      const res = await api.post('/attendance/sessions', {
        subjectId: activeAlloc.subject._id,
        sectionId: activeAlloc.section._id,
        semesterId: activeAlloc.semester._id,
        dateKey,
        period: Number(period),
        topic,
        records,
      });
      toast.success(res.data.message);
      queryClient.invalidateQueries({ queryKey: ['faculty-sessions'] });
      queryClient.invalidateQueries({ queryKey: ['faculty-dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['attendance-roster'] });
    } catch (err) {
      toast.error('Unable to save attendance', err?.response?.data?.message || 'Please check fields.');
    } finally {
      setSaving(false);
    }
  };

  const handleExportCsv = async () => {
    if (!activeAlloc) return;
    try {
      const res = await api.get('/attendance/reports', {
        params: {
          subjectId: activeAlloc.subject._id,
          sectionId: activeAlloc.section._id,
          format: 'csv',
        },
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.download = `attendance-${activeAlloc.subject.code}-${activeAlloc.section.name}.csv`;
      link.click();
      window.URL.revokeObjectURL(url);
      toast.success('CSV report downloaded.');
    } catch {
      toast.error('Unable to export CSV report.');
    }
  };

  if (allocLoading) return <CardSkeleton rows={6} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Attendance Management"
        subtitle="Record daily attendance, edit previous sessions, and export section reports."
        actions={
          activeAlloc && (
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Download className="h-4 w-4" />}
              onClick={handleExportCsv}
            >
              Export CSV
            </Button>
          )
        }
      />

      {allocations.length === 0 ? (
        <EmptyState
          title="No classes assigned yet"
          description="Ask your administrator to allocate your subject and section assignments."
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <Card>
              <CardHeader>
                <CardTitle>Session Details</CardTitle>
                <CardDescription>
                  Select class, date, and period to load or update student attendance.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Select
                  label="Subject & Section"
                  value={selectedAssignmentId}
                  onChange={(e) => setSelectedAssignmentId(e.target.value)}
                  options={allocations.map((a) => ({
                    value: a._id,
                    label: `${a.subject?.code} · ${a.subject?.name} (${a.section?.name})`,
                  }))}
                />
                <DatePicker
                  label="Class date"
                  value={dateKey}
                  onChange={(e) => setDateKey(e.target.value)}
                />
                <Select
                  label="Class period"
                  value={String(period)}
                  onChange={(e) => setPeriod(Number(e.target.value))}
                  options={[1, 2, 3, 4, 5, 6, 7, 8].map((p) => ({
                    value: String(p),
                    label: `Period ${p}`,
                  }))}
                />
                <Input
                  label="Lecture topic (optional)"
                  placeholder="e.g. Trees & Graph Traversal"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle>
                    Student Roster ({students.length})
                    {rosterData?.session && (
                      <Badge variant="info" className="ml-2">
                        Editing saved session
                      </Badge>
                    )}
                  </CardTitle>
                  <CardDescription>Mark Present, Absent, or Leave for each student</CardDescription>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    leftIcon={<CheckCheck className="h-4 w-4" />}
                    onClick={markAllPresent}
                  >
                    Mark all present
                  </Button>
                  <Button
                    size="sm"
                    loading={saving}
                    leftIcon={<Save className="h-4 w-4" />}
                    onClick={handleSave}
                  >
                    Save attendance
                  </Button>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <SearchBar
                  value={search}
                  onChange={setSearch}
                  placeholder="Search students by name or roll ID..."
                />

                {rosterLoading ? (
                  <CardSkeleton rows={5} />
                ) : visibleStudents.length === 0 ? (
                  <p className="py-6 text-center text-sm text-ink-secondary">
                    No enrolled students found.
                  </p>
                ) : (
                  <div className="divide-y divide-line-divider rounded-control border border-line">
                    {visibleStudents.map((st) => {
                      const currentStatus = marks[st._id] || 'Present';
                      return (
                        <div
                          key={st._id}
                          className="flex flex-col gap-2.5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-ink-primary">
                              {st.fullName}
                            </p>
                            <p className="text-xs text-ink-muted">{st.studentId || st.email}</p>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {['Present', 'Absent', 'Leave'].map((statusOpt) => {
                              const active = currentStatus === statusOpt;
                              const activeColor =
                                statusOpt === 'Present'
                                  ? 'bg-[var(--status-success-soft)] text-status-success border-status-success/40'
                                  : statusOpt === 'Absent'
                                  ? 'bg-[var(--status-error-soft)] text-status-error border-status-error/40'
                                  : 'bg-[var(--status-warning-soft)] text-status-warning border-status-warning/40';
                              return (
                                <button
                                  key={statusOpt}
                                  type="button"
                                  onClick={() =>
                                    setMarks((prev) => ({ ...prev, [st._id]: statusOpt }))
                                  }
                                  className={cn(
                                    'min-h-[36px] rounded-lg border px-3 text-xs font-semibold transition-colors',
                                    active
                                      ? activeColor
                                      : 'border-line bg-surface text-ink-secondary hover:bg-surface-secondary'
                                  )}
                                >
                                  {statusOpt}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <Card className="lg:col-span-4 h-fit">
            <CardHeader>
              <CardTitle>Previous Sessions</CardTitle>
              <CardDescription>Click any session to review or edit</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5 pt-4">
              {!pastSessions?.length ? (
                <p className="text-sm text-ink-secondary">No sessions recorded yet.</p>
              ) : (
                pastSessions.slice(0, 12).map((sess) => (
                  <button
                    key={sess._id}
                    type="button"
                    onClick={() => {
                      const matched = allocations.find(
                        (a) =>
                          a.subject?._id === sess.subject?._id &&
                          a.section?._id === sess.section?._id
                      );
                      if (matched) setSelectedAssignmentId(matched._id);
                      setDateKey(sess.dateKey);
                      setPeriod(sess.period);
                    }}
                    className="w-full text-left rounded-control border border-line-divider bg-surface-secondary/40 p-3 hover:border-brand/40 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-ink-primary">
                        {sess.subject?.code} · {sess.section?.name}
                      </span>
                      <Badge variant="success">
                        {sess.presentCount}/{sess.totalCount}
                      </Badge>
                    </div>
                    <p className="mt-1 text-[11px] text-ink-muted">
                      {sess.dateKey} · Period {sess.period}
                    </p>
                  </button>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
