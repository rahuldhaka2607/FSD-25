import { useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  Download,
  FileText,
  History,
  MessageSquare,
  Upload,
} from 'lucide-react';
import { api, resolveFileUrl } from '@/services/api';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/forms/Select';
import { Textarea } from '@/components/forms/Textarea';
import { FileUploader } from '@/components/forms/FileUploader';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { CardSkeleton } from '@/components/ui/LoadingSkeleton';
import { useToast } from '@/contexts/ToastContext';

const STATUS_BADGE = {
  Pending: 'warning',
  Submitted: 'info',
  Overdue: 'error',
  'Submitted late': 'warning',
  Graded: 'success',
};

const STATUS_OPTIONS = [
  { value: 'All', label: 'All statuses' },
  { value: 'Pending', label: 'Pending' },
  { value: 'Submitted', label: 'Submitted' },
  { value: 'Overdue', label: 'Overdue' },
  { value: 'Submitted late', label: 'Submitted late' },
  { value: 'Graded', label: 'Graded' },
];

export default function StudentAssignmentsPage() {
  const [subjectFilter, setSubjectFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [activeAssignment, setActiveAssignment] = useState(null);
  const [submissionFile, setSubmissionFile] = useState(null);
  const [notes, setNotes] = useState('');
  const [uploadProgress, setUploadProgress] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const toast = useToast();
  const queryClient = useQueryClient();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['student-assignments'],
    queryFn: async () => {
      const res = await api.get('/assignments');
      return res.data.data.assignments;
    },
  });

  const assignments = useMemo(() => data || [], [data]);

  const subjectOptions = useMemo(() => {
    const map = new Map();
    for (const a of assignments) {
      if (a.subject) map.set(a.subject._id, `${a.subject.name} (${a.subject.code})`);
    }
    return [
      { value: 'All', label: 'All subjects' },
      ...Array.from(map.entries()).map(([value, label]) => ({ value, label })),
    ];
  }, [assignments]);

  const filtered = useMemo(() => {
    return assignments.filter((a) => {
      if (subjectFilter !== 'All' && a.subject?._id !== subjectFilter) return false;
      if (statusFilter !== 'All' && a.computedStatus !== statusFilter) return false;
      return true;
    });
  }, [assignments, subjectFilter, statusFilter]);

  const openModal = (assignment) => {
    setActiveAssignment(assignment);
    setSubmissionFile(null);
    setNotes(assignment.submission?.notes || '');
    setUploadProgress(null);
  };

  const handleSubmitWork = async (e) => {
    e.preventDefault();
    if (!submissionFile) {
      toast.error('File required', 'Please attach your assignment submission file.');
      return;
    }

    const formData = new FormData();
    formData.append('file', submissionFile);
    formData.append('notes', notes);

    setSubmitting(true);
    setUploadProgress(10);
    try {
      const res = await api.post(`/assignments/${activeAssignment._id}/submit`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (evt) => {
          if (evt.total) {
            setUploadProgress(Math.round((evt.loaded / evt.total) * 100));
          }
        },
      });
      toast.success('Submission uploaded', res.data.message);
      queryClient.invalidateQueries({ queryKey: ['student-assignments'] });
      queryClient.invalidateQueries({ queryKey: ['student-dashboard'] });
      setActiveAssignment(null);
    } catch (err) {
      toast.error('Submission failed', err?.response?.data?.message || 'Unable to submit assignment.');
    } finally {
      setSubmitting(false);
      setUploadProgress(null);
    }
  };

  if (isLoading) return <CardSkeleton rows={6} />;
  if (isError) return <ErrorState onRetry={refetch} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Assignments"
        subtitle="Review assignment instructions, submit coursework, and track faculty feedback."
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:max-w-xl">
        <Select
          label="Filter by subject"
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
          options={subjectOptions}
        />
        <Select
          label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          options={STATUS_OPTIONS}
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No assignments match your filters"
          description="You're all caught up, or try clearing the subject and status filters."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((item) => {
            const sub = item.submission;
            return (
              <Card key={item._id} className="flex flex-col justify-between">
                <CardContent className="space-y-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-brand">
                        {item.subject?.code} · {item.subject?.name}
                      </p>
                      <h2 className="mt-1 font-heading text-base font-semibold text-ink-primary">
                        {item.title}
                      </h2>
                    </div>
                    <Badge variant={STATUS_BADGE[item.computedStatus] || 'neutral'} dot>
                      {item.computedStatus}
                    </Badge>
                  </div>

                  <p className="line-clamp-2 text-sm text-ink-secondary">{item.instructions}</p>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-ink-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      Due{' '}
                      {new Date(item.dueDate).toLocaleString('en-IN', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                        timeZone: 'Asia/Kolkata',
                      })}
                    </span>
                    <span>Max marks: {item.maxMarks}</span>
                  </div>

                  {sub?.status === 'Graded' && (
                    <div className="rounded-control border border-status-success/25 bg-[var(--status-success-soft)]/50 p-3 text-xs">
                      <p className="font-semibold text-status-success">
                        Score: {sub.marksAwarded} / {item.maxMarks}
                      </p>
                      {sub.feedback && (
                        <p className="mt-1 text-ink-primary">{sub.feedback}</p>
                      )}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-line-divider">
                    {item.attachment?.url ? (
                      <a
                        href={resolveFileUrl(`${item.attachment.url}?download=1`)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-brand hover:underline"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Reference file</span>
                      </a>
                    ) : (
                      <span className="text-xs text-ink-muted">
                        By {item.faculty?.fullName || 'Faculty'}
                      </span>
                    )}

                    <Button
                      size="sm"
                      variant={sub ? 'outline' : 'primary'}
                      onClick={() => openModal(item)}
                    >
                      {sub ? 'View details' : 'Submit work'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(activeAssignment)}
        onClose={() => setActiveAssignment(null)}
        title={activeAssignment?.title}
        description={
          activeAssignment
            ? `${activeAssignment.subject?.name} (${activeAssignment.subject?.code}) · Max marks: ${activeAssignment.maxMarks}`
            : ''
        }
        size="lg"
      >
        {activeAssignment && (
          <div className="space-y-5">
            <div className="rounded-control border border-line-divider bg-surface-secondary/50 p-4 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Instructions
              </p>
              <p className="text-sm text-ink-primary whitespace-pre-line">
                {activeAssignment.instructions}
              </p>
              {activeAssignment.attachment?.url && (
                <a
                  href={resolveFileUrl(`${activeAssignment.attachment.url}?download=1`)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 pt-2 text-xs font-semibold text-brand hover:underline"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download supporting document ({activeAssignment.attachment.filename})</span>
                </a>
              )}
            </div>

            {activeAssignment.submission && (
              <div className="rounded-control border border-line p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-primary">
                    <CheckCircle2 className="h-4 w-4 text-status-success" />
                    Latest submission (Attempt #{activeAssignment.submission.attemptNumber})
                  </span>
                  <Badge variant={STATUS_BADGE[activeAssignment.computedStatus] || 'info'}>
                    {activeAssignment.submission.status}
                  </Badge>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-secondary">
                  <span className="inline-flex items-center gap-1.5">
                    <FileText className="h-3.5 w-3.5 text-brand" />
                    {activeAssignment.submission.file?.filename}
                  </span>
                  <a
                    href={resolveFileUrl(`${activeAssignment.submission.file?.url}?download=1`)}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-brand hover:underline"
                  >
                    Download submitted file
                  </a>
                </div>

                {activeAssignment.submission.status === 'Graded' && (
                  <div className="rounded-lg bg-surface-secondary p-3 text-xs space-y-1">
                    <p className="font-semibold text-ink-primary">
                      Grade: {activeAssignment.submission.marksAwarded} / {activeAssignment.maxMarks}
                    </p>
                    {activeAssignment.submission.feedback && (
                      <p className="flex items-start gap-1.5 text-ink-secondary">
                        <MessageSquare className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span>{activeAssignment.submission.feedback}</span>
                      </p>
                    )}
                  </div>
                )}

                {activeAssignment.submission.history?.length > 0 && (
                  <div className="pt-2 border-t border-line-divider">
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-ink-muted mb-1.5">
                      <History className="h-3.5 w-3.5" />
                      <span>Submission history</span>
                    </p>
                    <ul className="space-y-1 text-xs text-ink-secondary">
                      {activeAssignment.submission.history.map((h) => (
                        <li key={h.attemptNumber}>
                          Attempt #{h.attemptNumber}: {h.filename} (
                          {new Date(h.submittedAt).toLocaleDateString('en-IN')})
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {(!activeAssignment.submission ||
              (activeAssignment.allowResubmission &&
                activeAssignment.submission.status !== 'Graded')) && (
              <form onSubmit={handleSubmitWork} className="space-y-4">
                <FileUploader
                  label={
                    activeAssignment.submission
                      ? 'Upload updated submission'
                      : 'Upload assignment file'
                  }
                  file={submissionFile}
                  onFileSelect={setSubmissionFile}
                  progress={uploadProgress}
                  helperText="Accepted: PDF, DOC, DOCX, PPT, ZIP, or Images (up to 10 MB)"
                />

                <Textarea
                  label="Submission notes (optional)"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add any clarifying notes for your faculty..."
                />

                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setActiveAssignment(null)}>
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    loading={submitting}
                    leftIcon={<Upload className="h-4 w-4" />}
                  >
                    {activeAssignment.submission ? 'Resubmit assignment' : 'Submit assignment'}
                  </Button>
                </div>
              </form>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
