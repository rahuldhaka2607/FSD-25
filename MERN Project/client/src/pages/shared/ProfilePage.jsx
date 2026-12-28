import { useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { BookOpen, Camera, GraduationCap, Mail, Phone, ShieldCheck } from 'lucide-react';
import { api, resolveFileUrl } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/forms/Input';
import { Textarea } from '@/components/forms/Textarea';
import { CardSkeleton } from '@/components/ui/LoadingSkeleton';

const profileSchema = z.object({
  fullName: z.string().trim().min(2, 'Name must be at least 2 characters.').max(80),
  phone: z.string().trim().max(25).optional(),
  bio: z.string().trim().max(300).optional(),
  designation: z.string().trim().max(80).optional(),
});

export default function ProfilePage() {
  const { user, updateUserState } = useAuth();
  const toast = useToast();
  const queryClient = useQueryClient();
  const fileInputRef = useRef(null);
  const [avatarUploading, setAvatarUploading] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['profile'],
    queryFn: async () => {
      const res = await api.get('/profile');
      return res.data.data;
    },
  });

  const profileUser = data?.user || user;
  const bindings = data?.academicBindings || [];

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(profileSchema),
    resetOptions: {
      keepDirtyValues: true,
    },
    values: {
      fullName: profileUser?.fullName || '',
      phone: profileUser?.phone || '',
      bio: profileUser?.bio || '',
      designation: profileUser?.designation || '',
    },
  });

  const onSubmit = async (values) => {
    try {
      const res = await api.patch('/profile', values);
      updateUserState(res.data.data.user);
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      toast.success('Your changes have been saved.');
    } catch (err) {
      toast.error('Update failed', err?.response?.data?.message || 'Please try again.');
    }
  };

  const handleAvatarChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('avatar', file);
    setAvatarUploading(true);
    try {
      const res = await api.post('/profile/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      updateUserState(res.data.data.user);
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      toast.success('Profile picture updated.');
    } catch (err) {
      toast.error('Avatar upload failed', err?.response?.data?.message || 'Please use PNG or JPG under 3 MB.');
    } finally {
      setAvatarUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  if (isLoading && !profileUser) {
    return <CardSkeleton rows={6} />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profile"
        subtitle="Manage your personal information and review your academic profile."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardContent className="flex flex-col items-center text-center">
            <div className="relative">
              <Avatar
                src={resolveFileUrl(profileUser?.avatarUrl)}
                name={profileUser?.fullName}
                size="xl"
              />
              <input
                ref={fileInputRef}
                type="file"
                accept=".png,.jpg,.jpeg,.webp"
                className="sr-only"
                onChange={handleAvatarChange}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={avatarUploading}
                aria-label="Upload profile picture"
                className="absolute bottom-0 right-0 inline-flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface text-brand shadow-sm hover:bg-surface-secondary"
              >
                <Camera className="h-4 w-4" />
              </button>
            </div>

            <h2 className="mt-4 font-heading text-lg font-semibold text-ink-primary">
              {profileUser?.fullName}
            </h2>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-ink-secondary">
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{profileUser?.email}</span>
            </p>

            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              <Badge variant="primary" className="capitalize">
                {profileUser?.role}
              </Badge>
              {profileUser?.isDemo && <Badge variant="info">Demo Account</Badge>}
            </div>

            <div className="mt-6 w-full space-y-2.5 border-t border-line-divider pt-5 text-left text-xs">
              {profileUser?.studentId && (
                <div className="flex justify-between">
                  <span className="text-ink-muted">Student ID</span>
                  <span className="font-semibold text-ink-primary">{profileUser.studentId}</span>
                </div>
              )}
              {profileUser?.employeeId && (
                <div className="flex justify-between">
                  <span className="text-ink-muted">Employee ID</span>
                  <span className="font-semibold text-ink-primary">{profileUser.employeeId}</span>
                </div>
              )}
              {profileUser?.department?.name && (
                <div className="flex justify-between gap-3">
                  <span className="text-ink-muted">Department</span>
                  <span className="font-semibold text-ink-primary text-right">
                    {profileUser.department.name}
                  </span>
                </div>
              )}
              {profileUser?.semester?.label && (
                <div className="flex justify-between">
                  <span className="text-ink-muted">Semester</span>
                  <span className="font-semibold text-ink-primary">{profileUser.semester.label}</span>
                </div>
              )}
              {profileUser?.section?.name && (
                <div className="flex justify-between">
                  <span className="text-ink-muted">Section</span>
                  <span className="font-semibold text-ink-primary">{profileUser.section.name}</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Personal Details</CardTitle>
              <CardDescription>Keep your contact details and bio accurate.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input
                    label="Full name"
                    error={errors.fullName?.message}
                    required
                    {...register('fullName')}
                  />
                  <Input
                    label="Phone number"
                    placeholder="Optional contact number"
                    leftIcon={<Phone className="h-4 w-4" />}
                    error={errors.phone?.message}
                    {...register('phone')}
                  />
                </div>

                {profileUser?.role === 'faculty' && (
                  <Input
                    label="Designation"
                    placeholder="e.g. Assistant Professor, CSE"
                    leftIcon={<ShieldCheck className="h-4 w-4" />}
                    error={errors.designation?.message}
                    {...register('designation')}
                  />
                )}

                <Textarea
                  label="Academic bio"
                  rows={3}
                  placeholder="Share your academic focus or interests..."
                  error={errors.bio?.message}
                  {...register('bio')}
                />

                <div className="flex justify-end">
                  <Button type="submit" loading={isSubmitting}>
                    Save changes
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {(profileUser?.role === 'student' || profileUser?.role === 'faculty') && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <GraduationCap className="h-5 w-5 text-brand" aria-hidden="true" />
                  <span>
                    {profileUser?.role === 'student' ? 'Enrolled Subjects' : 'Assigned Subjects'}
                  </span>
                </CardTitle>
                <CardDescription>
                  Subjects linked to your current semester and section.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {bindings.length === 0 ? (
                  <p className="text-sm text-ink-secondary">
                    No subject enrollments have been assigned yet.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {bindings.map((item) => (
                      <div
                        key={item._id}
                        className="flex items-start gap-3 rounded-control border border-line-divider bg-surface-secondary/50 p-3.5"
                      >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
                          <BookOpen className="h-4 w-4" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-ink-primary">
                            {item.subject?.name}
                          </p>
                          <p className="mt-0.5 text-xs text-ink-muted">
                            {item.subject?.code} · {item.section?.name} · {item.subject?.credits || 4} Credits
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
