import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, CheckCheck, ExternalLink } from 'lucide-react';
import { api } from '@/services/api';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { CardSkeleton } from '@/components/ui/LoadingSkeleton';
import { useToast } from '@/contexts/ToastContext';
import { cn } from '@/utils/cn';

export default function NotificationsPage() {
  const [filter, setFilter] = useState('all');
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const toast = useToast();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      const res = await api.get('/notifications');
      return res.data.data;
    },
  });

  const markReadMutation = useMutation({
    mutationFn: (id) => api.patch(`/notifications/${id}/read`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });

  const markAllMutation = useMutation({
    mutationFn: () => api.post('/notifications/read-all'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      toast.success('All notifications marked as read.');
    },
  });

  const notifications = data?.notifications || [];
  const unreadCount = data?.unreadCount || 0;
  const visible =
    filter === 'unread' ? notifications.filter((n) => !n.isRead) : notifications;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        subtitle="Stay updated on new assignments, grades, attendance updates, and campus events."
        actions={
          unreadCount > 0 && (
            <Button
              variant="outline"
              size="sm"
              loading={markAllMutation.isPending}
              leftIcon={<CheckCheck className="h-4 w-4" />}
              onClick={() => markAllMutation.mutate()}
            >
              Mark all as read
            </Button>
          )
        }
      />

      <div className="flex items-center gap-2">
        <Button
          variant={filter === 'all' ? 'primary' : 'outline'}
          size="sm"
          onClick={() => setFilter('all')}
        >
          All ({notifications.length})
        </Button>
        <Button
          variant={filter === 'unread' ? 'primary' : 'outline'}
          size="sm"
          onClick={() => setFilter('unread')}
        >
          Unread ({unreadCount})
        </Button>
      </div>

      {isLoading ? (
        <CardSkeleton rows={5} />
      ) : isError ? (
        <ErrorState onRetry={refetch} />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="You're all caught up."
          description="New updates from your courses and campus activities will appear here."
        />
      ) : (
        <Card>
          <CardContent className="p-0 divide-y divide-line-divider">
            {visible.map((item) => (
              <div
                key={item._id}
                className={cn(
                  'flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between transition-colors',
                  !item.isRead && 'bg-brand-soft/25'
                )}
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {!item.isRead && <span className="h-2 w-2 rounded-full bg-brand" />}
                    <p className="text-sm font-semibold text-ink-primary">{item.title}</p>
                    <Badge variant="neutral" className="capitalize">
                      {item.type}
                    </Badge>
                  </div>
                  <p className="text-sm text-ink-secondary">{item.message}</p>
                  <p className="text-xs text-ink-muted">
                    {new Date(item.createdAt).toLocaleString('en-IN', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {!item.isRead && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => markReadMutation.mutate(item._id)}
                    >
                      Mark read
                    </Button>
                  )}
                  {item.link && (
                    <Button
                      variant="outline"
                      size="sm"
                      rightIcon={<ExternalLink className="h-3.5 w-3.5" />}
                      onClick={() => {
                        if (!item.isRead) markReadMutation.mutate(item._id);
                        navigate(item.link);
                      }}
                    >
                      Open
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
