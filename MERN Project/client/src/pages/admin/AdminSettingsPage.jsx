import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ShieldAlert } from 'lucide-react';
import { api } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/forms/Input';
import { Checkbox } from '@/components/forms/Checkbox';
import { Button } from '@/components/ui/Button';
import { CardSkeleton } from '@/components/ui/LoadingSkeleton';
import { useToast } from '@/contexts/ToastContext';

export default function AdminSettingsPage() {
  const { user } = useAuth();
  const toast = useToast();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-settings'],
    queryFn: async () => {
      const res = await api.get('/admin/settings');
      return res.data.data.settings;
    },
  });

  const [form, setForm] = useState({
    campusName: '',
    attendanceTargetPercent: 75,
    campusTimezone: 'Asia/Kolkata',
    currentAcademicYear: '2026-27',
    currentSemesterLabel: 'Semester V',
    allowStudentRegistration: true,
    requireFacultyApproval: true,
  });

  useEffect(() => {
    if (data) {
      setForm({
        campusName: data.campusName || '',
        attendanceTargetPercent: data.attendanceTargetPercent ?? 75,
        campusTimezone: data.campusTimezone || 'Asia/Kolkata',
        currentAcademicYear: data.currentAcademicYear || '2026-27',
        currentSemesterLabel: data.currentSemesterLabel || 'Semester V',
        allowStudentRegistration: data.allowStudentRegistration ?? true,
        requireFacultyApproval: data.requireFacultyApproval ?? true,
      });
    }
  }, [data]);

  const mutation = useMutation({
    mutationFn: (payload) => api.patch('/admin/settings', payload),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['admin-settings'] });
      toast.success(res.data.message);
    },
    onError: (err) =>
      toast.error('Restricted', err?.response?.data?.message || 'Unable to save system preferences.'),
  });

  if (isLoading) return <CardSkeleton rows={5} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="System Preferences"
        subtitle="Configure default attendance thresholds, registration rules, and academic metadata."
      />

      {user?.isDemo && (
        <div className="flex items-start gap-3 rounded-card border border-status-info/30 bg-[var(--status-info-soft)] p-4 text-xs text-ink-primary">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-status-info" />
          <p>
            You are viewing global system preferences in <strong>Demo Mode</strong>. Changes to
            institution-wide security policies require a non-demo system administrator account.
          </p>
        </div>
      )}

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Campus Configuration</CardTitle>
          <CardDescription>Global CampusPlus defaults across all workspaces</CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              mutation.mutate({
                ...form,
                attendanceTargetPercent: Number(form.attendanceTargetPercent),
              });
            }}
            className="space-y-4"
          >
            <Input
              label="Institution / Campus title"
              value={form.campusName}
              onChange={(e) => setForm((p) => ({ ...p, campusName: e.target.value }))}
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Default attendance target (%)"
                type="number"
                min={50}
                max={95}
                value={form.attendanceTargetPercent}
                onChange={(e) =>
                  setForm((p) => ({ ...p, attendanceTargetPercent: e.target.value }))
                }
              />
              <Input
                label="Campus timezone"
                value={form.campusTimezone}
                onChange={(e) => setForm((p) => ({ ...p, campusTimezone: e.target.value }))}
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Current academic year"
                value={form.currentAcademicYear}
                onChange={(e) =>
                  setForm((p) => ({ ...p, currentAcademicYear: e.target.value }))
                }
              />
              <Input
                label="Current semester label"
                value={form.currentSemesterLabel}
                onChange={(e) =>
                  setForm((p) => ({ ...p, currentSemesterLabel: e.target.value }))
                }
              />
            </div>

            <div className="space-y-1 pt-2">
              <Checkbox
                label="Allow student self-registration"
                checked={form.allowStudentRegistration}
                onChange={(e) =>
                  setForm((p) => ({ ...p, allowStudentRegistration: e.target.checked }))
                }
              />
              <Checkbox
                label="Require administrator approval for new faculty accounts"
                checked={form.requireFacultyApproval}
                onChange={(e) =>
                  setForm((p) => ({ ...p, requireFacultyApproval: e.target.checked }))
                }
              />
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" loading={mutation.isPending} disabled={user?.isDemo}>
                Save preferences
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
