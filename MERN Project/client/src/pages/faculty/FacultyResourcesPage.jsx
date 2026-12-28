import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { BookOpen, Download, Edit3, Plus, Trash2 } from 'lucide-react';
import { api, resolveFileUrl } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { ConfirmationDialog } from '@/components/ui/ConfirmationDialog';
import { Input } from '@/components/forms/Input';
import { Select } from '@/components/forms/Select';
import { Textarea } from '@/components/forms/Textarea';
import { FileUploader } from '@/components/forms/FileUploader';
import { EmptyState } from '@/components/ui/EmptyState';
import { CardSkeleton } from '@/components/ui/LoadingSkeleton';
import { useToast } from '@/contexts/ToastContext';

const CATEGORIES = [
  'Notes',
  'Practical Manual',
  'Previous Year Paper',
  'Presentation',
  'Reference Link',
];

export default function FacultyResourcesPage() {
  const { user } = useAuth();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [allocId, setAllocId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Notes');
  const [externalUrl, setExternalUrl] = useState('');
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const toast = useToast();
  const queryClient = useQueryClient();

  const { data: allocations } = useQuery({
    queryKey: ['faculty-allocations'],
    queryFn: async () => {
      const res = await api.get('/academics/faculty-assignments');
      return res.data.data.assignments;
    },
  });

  const { data: resourcesData, isLoading } = useQuery({
    queryKey: ['resources-faculty'],
    queryFn: async () => {
      const res = await api.get('/resources');
      return res.data.data.resources;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/resources/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resources-faculty'] });
      queryClient.invalidateQueries({ queryKey: ['resources'] });
      toast.info('Resource deleted.');
      setDeleteTarget(null);
    },
    onError: (err) => toast.error('Delete failed', err?.response?.data?.message || 'Unauthorized.'),
  });

  const myResources = useMemo(
    () =>
      (resourcesData || []).filter(
        (r) => user?.role === 'admin' || String(r.uploadedBy?._id) === String(user?._id)
      ),
    [resourcesData, user]
  );

  const openCreate = () => {
    setEditing(null);
    setAllocId(allocations?.[0]?._id || '');
    setTitle('');
    setDescription('');
    setCategory('Notes');
    setExternalUrl('');
    setFile(null);
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setTitle(item.title);
    setDescription(item.description || '');
    setCategory(item.category);
    setExternalUrl(item.externalUrl || '');
    setFile(null);
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await api.patch(`/resources/${editing._id}`, {
          title,
          description,
          category,
          externalUrl,
        });
        toast.success('Resource details updated.');
      } else {
        const alloc = (allocations || []).find((a) => a._id === allocId);
        if (!alloc) {
          toast.error('Please select a subject.');
          setSaving(false);
          return;
        }
        const formData = new FormData();
        formData.append('title', title);
        formData.append('description', description);
        formData.append('category', category);
        formData.append('subjectId', alloc.subject._id);
        formData.append('semesterId', alloc.semester._id);
        formData.append('sectionId', alloc.section._id);
        if (externalUrl) formData.append('externalUrl', externalUrl);
        if (file) formData.append('file', file);

        await api.post('/resources', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success('Study resource uploaded.');
      }

      queryClient.invalidateQueries({ queryKey: ['resources-faculty'] });
      queryClient.invalidateQueries({ queryKey: ['resources'] });
      setModalOpen(false);
    } catch (err) {
      toast.error('Upload failed', err?.response?.data?.message || 'Check file or link details.');
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) return <CardSkeleton rows={5} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Upload Study Resources"
        subtitle="Share notes, lab manuals, presentations, and reference links with your sections."
        actions={
          <Button leftIcon={<Plus className="h-4 w-4" />} onClick={openCreate}>
            Upload material
          </Button>
        }
      />

      {myResources.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No study resources uploaded yet"
          description="Upload notes, practical manuals, or reference links for your enrolled students."
          action={<Button onClick={openCreate}>Upload material</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {myResources.map((item) => (
            <Card key={item._id}>
              <CardContent className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-brand">
                      {item.subject?.code} · {item.section?.name || 'All sections'}
                    </p>
                    <h2 className="mt-0.5 font-heading text-base font-semibold text-ink-primary">
                      {item.title}
                    </h2>
                  </div>
                  <Badge variant="neutral">{item.category}</Badge>
                </div>

                {item.description && (
                  <p className="text-sm text-ink-secondary line-clamp-2">{item.description}</p>
                )}

                <div className="flex items-center justify-between pt-2 border-t border-line-divider">
                  <div className="flex items-center gap-2 text-xs text-ink-muted">
                    <span>{item.fileType}</span>
                    <span>·</span>
                    <span>{item.downloadCount} downloads</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {(item.fileUrl || item.externalUrl) && (
                      <a
                        href={resolveFileUrl(
                          item.fileUrl ? `${item.fileUrl}?download=1` : item.externalUrl
                        )}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <Button size="sm" variant="outline" leftIcon={<Download className="h-3.5 w-3.5" />}>
                          Open
                        </Button>
                      </a>
                    )}
                    <Button size="sm" variant="ghost" onClick={() => openEdit(item)}>
                      <Edit3 className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setDeleteTarget(item)}>
                      <Trash2 className="h-4 w-4 text-status-error" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit resource details' : 'Upload study resource'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          {!editing && (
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

          <Input label="Resource title" value={title} onChange={(e) => setTitle(e.target.value)} required />

          <Select
            label="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            options={CATEGORIES.map((c) => ({ value: c, label: c }))}
          />

          <Textarea
            label="Description"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          {!editing && (
            <FileUploader
              label="Upload file (PDF, PPT, DOC, ZIP)"
              file={file}
              onFileSelect={setFile}
            />
          )}

          <Input
            label="Or external reference URL"
            placeholder="https://..."
            value={externalUrl}
            onChange={(e) => setExternalUrl(e.target.value)}
          />

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editing ? 'Save changes' : 'Publish resource'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmationDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteMutation.mutate(deleteTarget._id)}
        loading={deleteMutation.isPending}
        title="Delete study resource?"
        description="Students will no longer be able to download this file."
        confirmLabel="Delete"
      />
    </div>
  );
}
