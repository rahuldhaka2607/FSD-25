import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ClipboardList, Download, Edit3, Eye, Plus, Trash2 } from 'lucide-react';
import { api, resolveFileUrl } from '@/services/api';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { ConfirmationDialog } from '@/components/ui/ConfirmationDialog';
import { Input } from '@/components/forms/Input';
import { Select } from '@/components/forms/Select';
import { Textarea } from '@/components/forms/Textarea';
import { Checkbox } from '@/components/forms/Checkbox';
import { FileUploader } from '@/components/forms/FileUploader';
import { EmptyState } from '@/components/ui/EmptyState';
import { CardSkeleton } from '@/components/ui/LoadingSkeleton';
import { useToast } from '@/contexts/ToastContext';

export default function FacultyAssignmentsPage() {
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [submissionsTarget, setSubmissionsTarget] = useState(null);

  const [allocId, setAllocId] = useState('');
  const [title, setTitle] = useState('');
  const [instructions, setInstructions] = useState('');
  const [maxMarks, setMaxMarks] = useState(20);
  const [dueDate, setDueDate] = useState('');
  const [allowResubmission, setAllowResubmission] = useState(true);
  const [attachmentFile, setAttachmentFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const [gradeDrafts, setGradeDrafts] = useState({});
  const toast = useToast();
  const queryClient = useQueryClient();

  const { data: allocations } = useQuery({
    queryKey: ['faculty-allocations'],
    queryFn: async () => {
      const res = await api.get('/academics/faculty-assignments');
      return res.data.data.assignments;
    },
  });

  const { data: assignmentsData, isLoading } = useQuery({
    queryKey: ['faculty-assignments'],
    queryFn: async () => {
      const res = await api.get('/assignments');
      return res.data.data.assignments;
    },
  });

  const { data: submissionsBundle, isLoading: submissionsLoading } = useQuery({
    queryKey: ['assignment-submissions', submissionsTarget?._id],
    enabled: Boolean(submissionsTarget),
    queryFn: async () => {
      const res = await api.get(`/assignments/${submissionsTarget._id}/submissions`);
      return res.data.data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/assignments/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['faculty-assignments'] });
      queryClient.invalidateQueries({ queryKey: ['faculty-dashboard'] });
      toast.info('Assignment deleted.');
      setDeleteTarget(null);
    },
    onError: (err) => toast.error('Delete failed', err?.response?.data?.message || 'Unable to delete.'),
  });

  const openCreateModal = () => {
    setEditingItem(null);
    setAllocId(allocations?.[0]?._id || '');
    setTitle('');
    setInstructions('');
    setMaxMarks(20);
    const defaultDue = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16);
    setDueDate(defaultDue);
    setAllowResubmission(true);
    setAttachmentFile(null);
    setFormModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setTitle(item.title);
    setInstructions(item.instructions);
    setMaxMarks(item.maxMarks);
    setDueDate(new Date(item.dueDate).toISOString().slice(0, 16));
    setAllowResubmission(item.allowResubmission);
    setAttachmentFile(null);
    setFormModalOpen(true);
  };

  const handleSaveAssignment = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('instructions', instructions);
      formData.append('maxMarks', String(maxMarks));
      formData.append('dueDate', new Date(dueDate).toISOString());
      formData.append('allowResubmission', String(allowResubmission));
      if (attachmentFile) formData.append('attachment', attachmentFile);

      if (editingItem) {
        await api.patch(`/assignments/${editingItem._id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success('Assignment updated.');
      } else {
        const alloc = (allocations || []).find((a) => a._id === allocId);
        if (!alloc) {
          toast.error('Please select a class allocation.');
          setSaving(false);
          return;
        }
        formData.append('subjectId', alloc.subject._id);
        formData.append('sectionId', alloc.section._id);
        formData.append('semesterId', alloc.semester._id);

        await api.post('/assignments', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success('Assignment created successfully.');
      }

      queryClient.invalidateQueries({ queryKey: ['faculty-assignments'] });
      queryClient.invalidateQueries({ queryKey: ['faculty-dashboard'] });
      setFormModalOpen(false);
    } catch (err) {
      toast.error('Save failed', err?.response?.data?.message || 'Check your inputs.');
    } finally {
      setSaving(false);
    }
  };

  const handleGrade = async (sub) => {
    const draft = gradeDrafts[sub._id] || {
      marksAwarded: sub.marksAwarded ?? 0,
      feedback: sub.feedback || '',
    };
    try {
      await api.patch(
        `/assignments/${submissionsTarget._id}/submissions/${sub._id}/grade`,
        {
          marksAwarded: Number(draft.marksAwarded),
          feedback: draft.feedback,
        }
      );
      toast.success('Grade and feedback saved.');
      queryClient.invalidateQueries({ queryKey: ['assignment-submissions', submissionsTarget._id] });
      queryClient.invalidateQueries({ queryKey: ['faculty-assignments'] });
      queryClient.invalidateQueries({ queryKey: ['faculty-dashboard'] });
    } catch (err) {
      toast.error('Grading failed', err?.response?.data?.message || 'Check marks limit.');
    }
  };

  const assignments = useMemo(() => assignmentsData || [], [assignmentsData]);

  if (isLoading) return <CardSkeleton rows={6} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Assignments & Grading"
        subtitle="Create coursework for assigned classes, download submissions, and publish grades."
        actions={
          <Button leftIcon={<Plus className="h-4 w-4" />} onClick={openCreateModal}>
            Create assignment
          </Button>
        }
      />

      {assignments.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No assignments published yet"
          description="Create your first assignment to start collecting student submissions."
          action={<Button onClick={openCreateModal}>Create assignment</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {assignments.map((item) => (
            <Card key={item._id}>
              <CardContent className="space-y-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-brand">
                      {item.subject?.code} · {item.section?.name}
                    </p>
                    <h2 className="mt-1 font-heading text-base font-semibold text-ink-primary">
                      {item.title}
                    </h2>
                  </div>
                  <Badge variant="neutral">{item.maxMarks} marks</Badge>
                </div>

                <p className="line-clamp-2 text-sm text-ink-secondary">{item.instructions}</p>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
                  <span>
                    Due {new Date(item.dueDate).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                  </span>
                  <span>
                    {item.submissionCount || 0} submitted · {item.gradedCount || 0} graded
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-line-divider">
                  <Button
                    size="sm"
                    variant="secondary"
                    leftIcon={<Eye className="h-3.5 w-3.5" />}
                    onClick={() => setSubmissionsTarget(item)}
                  >
                    Submissions ({item.submissionCount || 0})
                  </Button>

                  <div className="flex items-center gap-1.5">
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label="Edit assignment"
                      onClick={() => openEditModal(item)}
                    >
                      <Edit3 className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label="Delete assignment"
                      onClick={() => setDeleteTarget(item)}
                    >
                      <Trash2 className="h-4 w-4 text-status-error" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      <Modal
        open={formModalOpen}
        onClose={() => setFormModalOpen(false)}
        title={editingItem ? 'Edit assignment' : 'Create assignment'}
        size="lg"
      >
        <form onSubmit={handleSaveAssignment} className="space-y-4">
          {!editingItem && (
            <Select
              label="Subject & Section"
              value={allocId}
              onChange={(e) => setAllocId(e.target.value)}
              options={(allocations || []).map((a) => ({
                value: a._id,
                label: `${a.subject?.code} · ${a.subject?.name} (${a.section?.name})`,
              }))}
              required
            />
          )}

          <Input
            label="Assignment title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <Textarea
            label="Instructions"
            rows={4}
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            required
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Maximum marks"
              type="number"
              min={1}
              max={200}
              value={maxMarks}
              onChange={(e) => setMaxMarks(e.target.value)}
              required
            />
            <Input
              label="Submission deadline"
              type="datetime-local"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              required
            />
          </div>

          <Checkbox
            label="Allow student resubmission before grading"
            checked={allowResubmission}
            onChange={(e) => setAllowResubmission(e.target.checked)}
          />

          <FileUploader
            label="Supporting document (optional)"
            file={attachmentFile}
            onFileSelect={setAttachmentFile}
          />

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setFormModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editingItem ? 'Save changes' : 'Publish assignment'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Submissions & Grading Modal */}
      <Modal
        open={Boolean(submissionsTarget)}
        onClose={() => setSubmissionsTarget(null)}
        title={`Submissions — ${submissionsTarget?.title || ''}`}
        description={`Max marks: ${submissionsTarget?.maxMarks || 20}`}
        size="xl"
      >
        {submissionsLoading ? (
          <CardSkeleton rows={4} />
        ) : !submissionsBundle?.submissions?.length ? (
          <p className="py-8 text-center text-sm text-ink-secondary">
            No student submissions received yet.
          </p>
        ) : (
          <div className="space-y-4">
            {submissionsBundle.submissions.map((sub) => {
              const draft = gradeDrafts[sub._id] || {
                marksAwarded: sub.marksAwarded ?? '',
                feedback: sub.feedback || '',
              };

              return (
                <div
                  key={sub._id}
                  className="rounded-card border border-line bg-surface-secondary/35 p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-sm text-ink-primary">
                        {sub.student?.fullName} ({sub.student?.studentId})
                      </p>
                      <p className="text-xs text-ink-muted">
                        Submitted {new Date(sub.submittedAt).toLocaleString('en-IN')} · Attempt #
                        {sub.attemptNumber}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={sub.status === 'Graded' ? 'success' : 'info'}>
                        {sub.status}
                      </Badge>
                      {sub.file?.url && (
                        <a
                          href={resolveFileUrl(`${sub.file.url}?download=1`)}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <Button
                            size="sm"
                            variant="outline"
                            leftIcon={<Download className="h-3.5 w-3.5" />}
                          >
                            {sub.file.filename}
                          </Button>
                        </a>
                      )}
                    </div>
                  </div>

                  {sub.notes && (
                    <p className="text-xs text-ink-secondary">Student notes: {sub.notes}</p>
                  )}

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 items-end pt-2 border-t border-line-divider">
                    <div className="sm:col-span-3">
                      <Input
                        label={`Marks (/ ${submissionsTarget.maxMarks})`}
                        type="number"
                        min={0}
                        max={submissionsTarget.maxMarks}
                        value={draft.marksAwarded}
                        onChange={(e) =>
                          setGradeDrafts((prev) => ({
                            ...prev,
                            [sub._id]: { ...draft, marksAwarded: e.target.value },
                          }))
                        }
                      />
                    </div>
                    <div className="sm:col-span-7">
                      <Input
                        label="Feedback"
                        placeholder="Constructive evaluation notes..."
                        value={draft.feedback}
                        onChange={(e) =>
                          setGradeDrafts((prev) => ({
                            ...prev,
                            [sub._id]: { ...draft, feedback: e.target.value },
                          }))
                        }
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <Button className="w-full" size="md" onClick={() => handleGrade(sub)}>
                        Save
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Modal>

      <ConfirmationDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteMutation.mutate(deleteTarget._id)}
        loading={deleteMutation.isPending}
        title="Delete assignment?"
        description="This will remove the assignment and all associated submissions permanently."
        confirmLabel="Delete"
      />
    </div>
  );
}
