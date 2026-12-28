import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Megaphone, Pin, Plus, Trash2 } from 'lucide-react';
import { api } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { SearchBar } from '@/components/ui/SearchBar';
import { Select } from '@/components/forms/Select';
import { Input } from '@/components/forms/Input';
import { Textarea } from '@/components/forms/Textarea';
import { Checkbox } from '@/components/forms/Checkbox';
import { Modal } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { CardSkeleton } from '@/components/ui/LoadingSkeleton';
import { useToast } from '@/contexts/ToastContext';

const createSchema = z.object({
  title: z.string().trim().min(3, 'Title is required.'),
  body: z.string().trim().min(5, 'Message body is required.'),
  scope: z.enum(['College', 'Department', 'Section']),
  departmentId: z.string().optional(),
  sectionId: z.string().optional(),
  isImportant: z.boolean().optional(),
  isPinned: z.boolean().optional(),
});

export default function AnnouncementsPage() {
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [scopeFilter, setScopeFilter] = useState('All');
  const [createOpen, setCreateOpen] = useState(false);

  const toast = useToast();
  const queryClient = useQueryClient();

  const { data: structure } = useQuery({
    queryKey: ['academic-structure'],
    queryFn: async () => {
      const res = await api.get('/academics/structure');
      return res.data.data;
    },
  });

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['announcements', search, scopeFilter],
    queryFn: async () => {
      const res = await api.get('/announcements', {
        params: { search, scope: scopeFilter },
      });
      return res.data.data.announcements;
    },
  });

  const markReadMutation = useMutation({
    mutationFn: (id) => api.post(`/announcements/${id}/read`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['announcements'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/announcements/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['announcements'] });
      toast.info('Announcement deleted.');
    },
  });

  const {
    register,
    watch,
    reset,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(createSchema),
    defaultValues: {
      title: '',
      body: '',
      scope: user?.role === 'faculty' ? 'Section' : 'College',
      departmentId: '',
      sectionId: '',
      isImportant: false,
      isPinned: false,
    },
  });

  const watchedScope = watch('scope');

  const onCreate = async (values) => {
    try {
      await api.post('/announcements', values);
      toast.success('Announcement published.');
      queryClient.invalidateQueries({ queryKey: ['announcements'] });
      setCreateOpen(false);
      reset();
    } catch (err) {
      toast.error('Publish failed', err?.response?.data?.message || 'Unable to publish announcement.');
    }
  };

  const announcements = useMemo(() => data || [], [data]);
  const canCreate = user?.role === 'admin' || user?.role === 'faculty';

  if (isLoading) return <CardSkeleton rows={5} />;
  if (isError) return <ErrorState onRetry={refetch} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Announcements"
        subtitle="Official college notices, department advisories, and section updates."
        actions={
          canCreate && (
            <Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => setCreateOpen(true)}>
              Create announcement
            </Button>
          )
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {['All', 'College', 'Department', 'Section'].map((scope) => (
            <Button
              key={scope}
              size="sm"
              variant={scopeFilter === scope ? 'primary' : 'outline'}
              onClick={() => setScopeFilter(scope)}
            >
              {scope}
            </Button>
          ))}
        </div>

        <div className="w-full sm:w-72">
          <SearchBar value={search} onChange={setSearch} placeholder="Search notices..." />
        </div>
      </div>

      {announcements.length === 0 ? (
        <EmptyState
          icon={Megaphone}
          title="No announcements yet"
          description="New updates from your department will appear here."
        />
      ) : (
        <div className="space-y-4">
          {announcements.map((item) => {
            const canDelete =
              user?.role === 'admin' || String(item.author?._id) === String(user?._id);

            return (
              <Card
                key={item._id}
                className={!item.isRead ? 'border-brand/30' : ''}
              >
                <CardContent className="space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {item.isPinned && (
                        <Badge variant="primary">
                          <Pin className="h-3 w-3" /> Pinned
                        </Badge>
                      )}
                      {item.isImportant && <Badge variant="warning">Important</Badge>}
                      <Badge variant="neutral">{item.scope}</Badge>
                      {!item.isRead && <Badge variant="info">New</Badge>}
                    </div>

                    <div className="flex items-center gap-2">
                      {!item.isRead && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => markReadMutation.mutate(item._id)}
                        >
                          Mark read
                        </Button>
                      )}
                      {canDelete && (
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label="Delete announcement"
                          onClick={() => deleteMutation.mutate(item._id)}
                        >
                          <Trash2 className="h-4 w-4 text-status-error" />
                        </Button>
                      )}
                    </div>
                  </div>

                  <div>
                    <h2 className="font-heading text-base sm:text-lg font-semibold text-ink-primary">
                      {item.title}
                    </h2>
                    <p className="mt-1.5 text-sm text-ink-secondary whitespace-pre-line">
                      {item.body}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-line-divider text-xs text-ink-muted">
                    <span>
                      Posted by {item.author?.fullName || 'Administration'} ·{' '}
                      {new Date(item.publishedAt).toLocaleDateString('en-IN', {
                        dateStyle: 'medium',
                      })}
                    </span>
                    {item.expiresAt && (
                      <span>
                        Valid until{' '}
                        {new Date(item.expiresAt).toLocaleDateString('en-IN', {
                          dateStyle: 'medium',
                        })}
                      </span>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create announcement"
        description="Publish a notice to your college, department, or section."
      >
        <form onSubmit={handleSubmit(onCreate)} className="space-y-4">
          <Input
            label="Headline"
            error={errors.title?.message}
            required
            {...register('title')}
          />

          <Select
            label="Target audience"
            options={[
              ...(user?.role === 'admin' ? [{ value: 'College', label: 'College-wide' }] : []),
              { value: 'Department', label: 'Department' },
              { value: 'Section', label: 'Specific Section' },
            ]}
            {...register('scope')}
          />

          {watchedScope === 'Department' && (
            <Select
              label="Department"
              placeholder="Select department"
              options={(structure?.departments || []).map((d) => ({
                value: d._id,
                label: d.name,
              }))}
              {...register('departmentId')}
            />
          )}

          {watchedScope === 'Section' && (
            <Select
              label="Section"
              placeholder="Select section"
              options={(structure?.sections || []).map((s) => ({
                value: s._id,
                label: `${s.name} (${s.code})`,
              }))}
              {...register('sectionId')}
            />
          )}

          <Textarea
            label="Message"
            rows={4}
            error={errors.body?.message}
            required
            {...register('body')}
          />

          <div className="flex flex-wrap gap-4">
            <Checkbox label="Mark as important" {...register('isImportant')} />
            {user?.role === 'admin' && (
              <Checkbox label="Pin to top" {...register('isPinned')} />
            )}
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={isSubmitting}>
              Publish
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
