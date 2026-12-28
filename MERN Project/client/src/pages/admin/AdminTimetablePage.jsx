import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2 } from 'lucide-react';
import { api } from '@/services/api';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/forms/Input';
import { Select } from '@/components/forms/Select';
import { Checkbox } from '@/components/forms/Checkbox';
import { ConfirmationDialog } from '@/components/ui/ConfirmationDialog';
import { useToast } from '@/contexts/ToastContext';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function AdminTimetablePage() {
  const [sectionId, setSectionId] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [conflictError, setConflictError] = useState('');
  const [form, setForm] = useState({
    dayOfWeek: 'Monday',
    periodNumber: 1,
    startTime: '09:00',
    endTime: '09:50',
    isBreak: false,
    breakLabel: 'Lunch Break',
    subjectId: '',
    facultyId: '',
    room: 'CS-201',
  });

  const toast = useToast();
  const queryClient = useQueryClient();

  const { data: structure } = useQuery({
    queryKey: ['academic-structure'],
    queryFn: async () => {
      const res = await api.get('/academics/structure');
      return res.data.data;
    },
  });

  const { data: facultyUsers } = useQuery({
    queryKey: ['admin-faculty-list'],
    queryFn: async () => {
      const res = await api.get('/admin/users', { params: { role: 'faculty', limit: 50 } });
      return res.data.data.users;
    },
  });

  const sections = useMemo(() => structure?.sections || [], [structure]);
  useEffect(() => {
    if (!sectionId && sections.length > 0) {
      setSectionId(sections[0]._id);
    }
  }, [sections, sectionId]);

  const { data: timetableData } = useQuery({
    queryKey: ['admin-timetable', sectionId],
    enabled: Boolean(sectionId),
    queryFn: async () => {
      const res = await api.get('/timetable', { params: { sectionId } });
      return res.data.data.slots;
    },
  });

  const createMutation = useMutation({
    mutationFn: (payload) => api.post('/timetable', payload),
    onSuccess: () => {
      setConflictError('');
      queryClient.invalidateQueries({ queryKey: ['admin-timetable', sectionId] });
      toast.success('Timetable entry added.');
    },
    onError: (err) => {
      const msg = err?.response?.data?.message || 'Unable to add timetable slot.';
      setConflictError(msg);
      toast.error('Schedule conflict or validation error', msg);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/timetable/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-timetable', sectionId] });
      toast.info('Timetable entry removed.');
      setDeleteTarget(null);
    },
  });

  const activeSection = sections.find((s) => s._id === sectionId);
  const slots = timetableData || [];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!activeSection) return;
    setConflictError('');
    createMutation.mutate({
      ...form,
      periodNumber: Number(form.periodNumber),
      sectionId: activeSection._id,
      semesterId: activeSection.semester?._id || activeSection.semester,
      subjectId: form.isBreak ? null : form.subjectId,
      facultyId: form.isBreak ? null : form.facultyId,
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Timetable Administration"
        subtitle="Manage section schedules with automatic faculty, classroom, and section conflict detection."
      />

      <div className="max-w-xs">
        <Select
          label="Section"
          value={sectionId}
          onChange={(e) => setSectionId(e.target.value)}
          options={sections.map((s) => ({ value: s._id, label: `${s.name} (${s.code})` }))}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-4 h-fit">
          <CardHeader>
            <CardTitle>Add Timetable Entry</CardTitle>
            <CardDescription>Conflicts are checked automatically across all sections</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {conflictError && (
                <div
                  role="alert"
                  className="rounded-control border border-status-error/30 bg-[var(--status-error-soft)] p-3 text-xs font-medium text-status-error"
                >
                  {conflictError}
                </div>
              )}

              <Select
                label="Day of week"
                value={form.dayOfWeek}
                onChange={(e) => setForm((p) => ({ ...p, dayOfWeek: e.target.value }))}
                options={DAYS.map((d) => ({ value: d, label: d }))}
              />

              <div className="grid grid-cols-3 gap-2">
                <Input
                  label="Period"
                  type="number"
                  min={1}
                  max={10}
                  value={form.periodNumber}
                  onChange={(e) => setForm((p) => ({ ...p, periodNumber: e.target.value }))}
                />
                <Input
                  label="Start"
                  type="time"
                  value={form.startTime}
                  onChange={(e) => setForm((p) => ({ ...p, startTime: e.target.value }))}
                />
                <Input
                  label="End"
                  type="time"
                  value={form.endTime}
                  onChange={(e) => setForm((p) => ({ ...p, endTime: e.target.value }))}
                />
              </div>

              <Checkbox
                label="Lunch or break period"
                checked={form.isBreak}
                onChange={(e) => setForm((p) => ({ ...p, isBreak: e.target.checked }))}
              />

              {form.isBreak ? (
                <Input
                  label="Break label"
                  value={form.breakLabel}
                  onChange={(e) => setForm((p) => ({ ...p, breakLabel: e.target.value }))}
                />
              ) : (
                <>
                  <Select
                    label="Subject"
                    placeholder="Select subject"
                    value={form.subjectId}
                    onChange={(e) => setForm((p) => ({ ...p, subjectId: e.target.value }))}
                    options={(structure?.subjects || []).map((s) => ({
                      value: s._id,
                      label: `${s.code} · ${s.name}`,
                    }))}
                    required
                  />
                  <Select
                    label="Faculty"
                    placeholder="Select faculty"
                    value={form.facultyId}
                    onChange={(e) => setForm((p) => ({ ...p, facultyId: e.target.value }))}
                    options={(facultyUsers || []).map((f) => ({
                      value: f._id,
                      label: f.fullName,
                    }))}
                    required
                  />
                  <Input
                    label="Classroom"
                    value={form.room}
                    onChange={(e) => setForm((p) => ({ ...p, room: e.target.value }))}
                  />
                </>
              )}

              <Button
                type="submit"
                className="w-full"
                loading={createMutation.isPending}
                leftIcon={<Plus className="h-4 w-4" />}
              >
                Add slot
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-8">
          <CardHeader>
            <CardTitle>Scheduled Entries ({slots.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 pt-4">
            {slots.map((slot) => (
              <div
                key={slot._id}
                className="flex items-center justify-between gap-3 rounded-control border border-line-divider p-3 text-sm"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="neutral">{slot.dayOfWeek}</Badge>
                    <span className="font-semibold text-brand text-xs">
                      {slot.startTime}–{slot.endTime}
                    </span>
                    <span className="font-medium text-ink-primary">
                      {slot.isBreak ? slot.breakLabel || 'Break' : slot.subject?.name}
                    </span>
                  </div>
                  {!slot.isBreak && (
                    <p className="mt-1 text-xs text-ink-muted">
                      {slot.faculty?.fullName} · {slot.room || 'No room'}
                    </p>
                  )}
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  aria-label="Delete slot"
                  onClick={() => setDeleteTarget(slot)}
                >
                  <Trash2 className="h-4 w-4 text-status-error" />
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <ConfirmationDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteMutation.mutate(deleteTarget._id)}
        loading={deleteMutation.isPending}
        title="Delete timetable entry?"
        description="This period slot will be removed from the section timetable."
        confirmLabel="Delete"
      />
    </div>
  );
}
