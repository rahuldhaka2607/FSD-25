import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Bell, Lock, LogOut, Palette, ShieldAlert, UserCircle2 } from 'lucide-react';
import { api } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/forms/Input';
import { Checkbox } from '@/components/forms/Checkbox';
import { ConfirmationDialog } from '@/components/ui/ConfirmationDialog';

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required.'),
    newPassword: z.string().min(8, 'New password must be at least 8 characters.'),
    confirmPassword: z.string().min(1, 'Confirm your new password.'),
  })
  .refine((v) => v.newPassword === v.confirmPassword, {
    message: 'New passwords do not match.',
    path: ['confirmPassword'],
  });

export default function SettingsPage() {
  const { user, logout, updateUserState } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [confirmDeactivate, setConfirmDeactivate] = useState(false);
  const [deactivating, setDeactivating] = useState(false);
  const [savingPrefs, setSavingPrefs] = useState(false);

  const [prefs, setPrefs] = useState({
    assignments: user?.notificationPreferences?.assignments ?? true,
    attendance: user?.notificationPreferences?.attendance ?? true,
    announcements: user?.notificationPreferences?.announcements ?? true,
    events: user?.notificationPreferences?.events ?? true,
    timetable: user?.notificationPreferences?.timetable ?? true,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  const onChangePassword = async (values) => {
    try {
      const res = await api.post('/auth/change-password', {
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      toast.success('Password updated', res.data.message);
      reset();
    } catch (err) {
      toast.error('Unable to update password', err?.response?.data?.message || 'Please check your current password.');
    }
  };

  const handleSavePrefs = async () => {
    setSavingPrefs(true);
    try {
      const res = await api.patch('/profile', { notificationPreferences: prefs });
      updateUserState(res.data.data.user);
      toast.success('Notification preferences saved.');
    } catch (err) {
      toast.error('Failed to save preferences', err?.response?.data?.message || 'Please try again.');
    } finally {
      setSavingPrefs(false);
    }
  };

  const handleDeactivate = async () => {
    setDeactivating(true);
    try {
      await api.post('/auth/deactivate');
      await logout({ skipServerCall: true });
      toast.info('Account deactivated.');
      navigate('/');
    } catch (err) {
      toast.error('Action blocked', err?.response?.data?.message || 'Unable to deactivate account.');
    } finally {
      setDeactivating(false);
      setConfirmDeactivate(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        subtitle="Customize theme preferences, notifications, and account security."
        actions={
          <Link to="/profile">
            <Button variant="outline" size="sm" leftIcon={<UserCircle2 className="h-4 w-4" />}>
              Edit Profile
            </Button>
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Palette className="h-5 w-5 text-brand" />
              <span>Appearance</span>
            </CardTitle>
            <CardDescription>
              Choose Light, Dark, or follow your operating system preference.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <ThemeToggle variant="segmented" />
            <p className="text-xs text-ink-muted">
              Your theme choice is stored locally and transitions smoothly across every page.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-brand" />
              <span>Notification Preferences</span>
            </CardTitle>
            <CardDescription>
              Select which academic events trigger workspace notifications.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
              {[
                { key: 'assignments', label: 'Assignments & grades' },
                { key: 'attendance', label: 'Attendance alerts' },
                { key: 'announcements', label: 'Announcements' },
                { key: 'events', label: 'Campus events' },
                { key: 'timetable', label: 'Timetable updates' },
              ].map((item) => (
                <Checkbox
                  key={item.key}
                  label={item.label}
                  checked={prefs[item.key]}
                  onChange={(e) =>
                    setPrefs((prev) => ({ ...prev, [item.key]: e.target.checked }))
                  }
                />
              ))}
            </div>
            <div className="pt-2 flex justify-end">
              <Button size="sm" loading={savingPrefs} onClick={handleSavePrefs}>
                Save preferences
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="h-5 w-5 text-brand" />
              <span>Change Password</span>
            </CardTitle>
            <CardDescription>
              {user?.isDemo
                ? 'Password updates are locked for demonstration accounts.'
                : 'Update your account password regularly to stay secure.'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onChangePassword)} className="space-y-3.5">
              <Input
                label="Current password"
                type="password"
                disabled={user?.isDemo}
                error={errors.currentPassword?.message}
                {...register('currentPassword')}
              />
              <Input
                label="New password"
                type="password"
                disabled={user?.isDemo}
                error={errors.newPassword?.message}
                {...register('newPassword')}
              />
              <Input
                label="Confirm new password"
                type="password"
                disabled={user?.isDemo}
                error={errors.confirmPassword?.message}
                {...register('confirmPassword')}
              />
              <div className="flex justify-end pt-1">
                <Button type="submit" size="sm" loading={isSubmitting} disabled={user?.isDemo}>
                  Update password
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-status-error" />
              <span>Account Security & Session</span>
            </CardTitle>
            <CardDescription>
              Sign out from all active tokens or deactivate your CampusPlus account.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-control border border-line-divider bg-surface-secondary/60 p-4">
              <div>
                <p className="text-sm font-semibold text-ink-primary">Sign out</p>
                <p className="text-xs text-ink-secondary">
                  Invalidates your current JWT session cleanly.
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                leftIcon={<LogOut className="h-4 w-4" />}
                onClick={async () => {
                  await logout();
                  navigate('/login');
                }}
              >
                Logout
              </Button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-control border border-status-error/25 bg-[var(--status-error-soft)]/50 p-4">
              <div>
                <p className="text-sm font-semibold text-ink-primary">Deactivate account</p>
                <p className="text-xs text-ink-secondary">
                  {user?.isDemo
                    ? 'Disabled for shared demonstration accounts.'
                    : 'Suspends access until restored by an administrator.'}
                </p>
              </div>
              <Button
                variant="danger"
                size="sm"
                disabled={user?.isDemo}
                onClick={() => setConfirmDeactivate(true)}
              >
                Deactivate
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <ConfirmationDialog
        open={confirmDeactivate}
        onClose={() => setConfirmDeactivate(false)}
        onConfirm={handleDeactivate}
        loading={deactivating}
        title="Deactivate your account?"
        description="You will be signed out immediately and will need an administrator to reactivate your access."
        confirmLabel="Deactivate account"
      />
    </div>
  );
}
