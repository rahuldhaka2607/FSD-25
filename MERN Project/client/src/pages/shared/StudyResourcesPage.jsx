import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Bookmark,
  BookOpen,
  Download,
  ExternalLink,
  Eye,
  FileCode2,
  FileSpreadsheet,
  FileText,
  Link2,
  Presentation,
} from 'lucide-react';
import { api, resolveFileUrl } from '@/services/api';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { SearchBar } from '@/components/ui/SearchBar';
import { Select } from '@/components/forms/Select';
import { Modal } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { CardSkeleton } from '@/components/ui/LoadingSkeleton';
import { useToast } from '@/contexts/ToastContext';

const CATEGORIES = [
  'All',
  'Notes',
  'Practical Manual',
  'Previous Year Paper',
  'Presentation',
  'Reference Link',
];

function formatSize(bytes) {
  if (!bytes) return 'External';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getFileIcon(type) {
  const upper = String(type || '').toUpperCase();
  if (upper === 'LINK') return Link2;
  if (upper === 'PPT' || upper === 'PPTX') return Presentation;
  if (upper === 'XLS' || upper === 'XLSX') return FileSpreadsheet;
  if (upper === 'ZIP' || upper === 'JS' || upper === 'HTML') return FileCode2;
  return FileText;
}

export default function StudyResourcesPage() {
  const [search, setSearch] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [semesterId, setSemesterId] = useState('');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('newest');
  const [previewResource, setPreviewResource] = useState(null);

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
    queryKey: ['resources', subjectId, semesterId, category, search, sort],
    queryFn: async () => {
      const res = await api.get('/resources', {
        params: { subjectId, semesterId, category, search, sort },
      });
      return res.data.data.resources;
    },
  });

  const bookmarkMutation = useMutation({
    mutationFn: (id) => api.post(`/resources/${id}/bookmark`),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['resources'] });
      queryClient.invalidateQueries({ queryKey: ['bookmarks'] });
      toast.success(res.data.message);
    },
    onError: () => toast.error('Unable to update bookmark.'),
  });

  const handleDownload = async (resource) => {
    try {
      const res = await api.post(`/resources/${resource._id}/download`);
      const targetUrl = res.data.data.downloadUrl;
      queryClient.invalidateQueries({ queryKey: ['resources'] });
      if (targetUrl) {
        window.open(resolveFileUrl(targetUrl), '_blank', 'noopener,noreferrer');
      }
    } catch {
      toast.error("We couldn't download this resource. Please try again.");
    }
  };

  const subjects = structure?.subjects || [];
  const semesters = structure?.semesters || [];
  const resources = useMemo(() => data || [], [data]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Study Resources"
        subtitle="Browse lecture notes, practical manuals, question papers, and reference links."
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search notes, manuals, topics..."
          />
        </div>
        <Select
          value={subjectId}
          onChange={(e) => setSubjectId(e.target.value)}
          options={[
            { value: '', label: 'All subjects' },
            ...subjects.map((s) => ({ value: s._id, label: `${s.code} · ${s.name}` })),
          ]}
        />
        <Select
          value={semesterId}
          onChange={(e) => setSemesterId(e.target.value)}
          options={[
            { value: '', label: 'All semesters' },
            ...semesters.map((s) => ({ value: s._id, label: s.label })),
          ]}
        />
        <Select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          options={[
            { value: 'newest', label: 'Recently added' },
            { value: 'popular', label: 'Most downloaded' },
            { value: 'title', label: 'Title (A–Z)' },
            { value: 'oldest', label: 'Oldest first' },
          ]}
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <Button
            key={cat}
            variant={category === cat ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setCategory(cat)}
          >
            {cat}
          </Button>
        ))}
      </div>

      {isLoading ? (
        <CardSkeleton rows={6} />
      ) : isError ? (
        <ErrorState
          title="We couldn't load your resources. Please try again."
          onRetry={refetch}
        />
      ) : resources.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No study resources found"
          description="Try clearing your search query or selecting another semester or category."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {resources.map((item) => {
            const Icon = getFileIcon(item.fileType);
            return (
              <Card key={item._id} className="flex flex-col justify-between">
                <CardContent className="space-y-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-brand">
                          {item.subject?.code} · {item.semester?.label}
                        </p>
                        <h2 className="mt-0.5 font-heading text-sm sm:text-base font-semibold text-ink-primary">
                          {item.title}
                        </h2>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => bookmarkMutation.mutate(item._id)}
                      aria-label={item.isBookmarked ? 'Remove bookmark' : 'Bookmark resource'}
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line hover:bg-surface-secondary"
                    >
                      <Bookmark
                        className={
                          item.isBookmarked
                            ? 'h-4 w-4 fill-brand text-brand'
                            : 'h-4 w-4 text-ink-muted'
                        }
                      />
                    </button>
                  </div>

                  {item.description && (
                    <p className="line-clamp-2 text-xs text-ink-secondary">{item.description}</p>
                  )}

                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="neutral">{item.category}</Badge>
                    <Badge variant="info">{item.fileType}</Badge>
                    <span className="text-[11px] text-ink-muted">
                      {formatSize(item.fileSize)} ·{' '}
                      {new Date(item.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                      })}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-line-divider">
                    <span className="truncate text-xs text-ink-muted">
                      By {item.uploadedBy?.fullName || 'Faculty'}
                    </span>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {item.fileUrl && item.fileType === 'PDF' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          leftIcon={<Eye className="h-3.5 w-3.5" />}
                          onClick={() => setPreviewResource(item)}
                        >
                          Preview
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        leftIcon={
                          item.storage === 'external' ? (
                            <ExternalLink className="h-3.5 w-3.5" />
                          ) : (
                            <Download className="h-3.5 w-3.5" />
                          )
                        }
                        onClick={() => handleDownload(item)}
                      >
                        {item.storage === 'external' ? 'Open link' : 'Download'}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(previewResource)}
        onClose={() => setPreviewResource(null)}
        title={previewResource?.title}
        description={previewResource?.subject?.name}
        size="xl"
      >
        {previewResource?.fileUrl && (
          <div className="space-y-4">
            <iframe
              title={previewResource.title}
              src={resolveFileUrl(previewResource.fileUrl)}
              className="h-[65vh] w-full rounded-control border border-line bg-surface-secondary"
            />
            <div className="flex justify-end">
              <Button
                size="sm"
                leftIcon={<Download className="h-4 w-4" />}
                onClick={() => handleDownload(previewResource)}
              >
                Download resource
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
