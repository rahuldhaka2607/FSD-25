import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bookmark, Download, ExternalLink, FileText, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api, resolveFileUrl } from '@/services/api';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { CardSkeleton } from '@/components/ui/LoadingSkeleton';
import { useToast } from '@/contexts/ToastContext';

export default function BookmarksPage() {
  const queryClient = useQueryClient();
  const toast = useToast();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['bookmarks'],
    queryFn: async () => {
      const res = await api.get('/resources/bookmarks');
      return res.data.data.bookmarks;
    },
  });

  const removeMutation = useMutation({
    mutationFn: (id) => api.post(`/resources/${id}/bookmark`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookmarks'] });
      queryClient.invalidateQueries({ queryKey: ['resources'] });
      toast.info('Removed from bookmarks.');
    },
  });

  const handleOpen = async (item) => {
    try {
      const res = await api.post(`/resources/${item._id}/download`);
      const url = res.data.data.downloadUrl;
      if (url) window.open(resolveFileUrl(url), '_blank', 'noopener,noreferrer');
    } catch {
      toast.error('Unable to download bookmarked resource.');
    }
  };

  if (isLoading) return <CardSkeleton rows={5} />;
  if (isError) return <ErrorState onRetry={refetch} />;

  const bookmarks = data || [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Bookmarks"
        subtitle="Quick access to your saved study notes, manuals, and references."
        actions={
          <Link to="/resources">
            <Button variant="outline" size="sm">
              Browse Library
            </Button>
          </Link>
        }
      />

      {bookmarks.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="No bookmarked resources yet"
          description="Save important notes, practical manuals, and question papers from the Study Resources library."
          action={
            <Link to="/resources">
              <Button size="sm">Explore Study Resources</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {bookmarks.map((item) => (
            <Card key={item._id}>
              <CardContent className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                    <FileText className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-brand">
                      {item.subject?.code} · {item.category}
                    </p>
                    <h2 className="mt-0.5 truncate font-heading text-base font-semibold text-ink-primary">
                      {item.title}
                    </h2>
                    <div className="mt-2 flex items-center gap-2">
                      <Badge variant="neutral">{item.fileType}</Badge>
                      <span className="text-xs text-ink-muted">
                        By {item.uploadedBy?.fullName || 'Faculty'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleOpen(item)}
                    leftIcon={
                      item.storage === 'external' ? (
                        <ExternalLink className="h-3.5 w-3.5" />
                      ) : (
                        <Download className="h-3.5 w-3.5" />
                      )
                    }
                  >
                    {item.storage === 'external' ? 'Open' : 'Download'}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label="Remove bookmark"
                    onClick={() => removeMutation.mutate(item._id)}
                  >
                    <Trash2 className="h-4 w-4 text-status-error" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
