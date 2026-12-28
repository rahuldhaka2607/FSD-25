import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { api } from '@/services/api';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/forms/Input';
import { Select } from '@/components/forms/Select';
import { Textarea } from '@/components/forms/Textarea';
import { Modal } from '@/components/ui/Modal';
import { ConfirmationDialog } from '@/components/ui/ConfirmationDialog';
import { CardSkeleton } from '@/components/ui/LoadingSkeleton';
import { useToast } from '@/contexts/ToastContext';

const CATEGORIES = [
  'Hackathon',
  'Coding Competition',
  'Photography',
  'Chess Tournament',
  'Technical Workshop',
  'Cultural Activity',
  'Seminar',
];

export default function AdminEventsPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'Hackathon',
    venue: '',
    startDate: '',
    endDate: '',
    registrationDeadline: '',
    capacity: 100,
    organizer: 'CampusPlus Student Activities',
    bannerTone: 'sage',
  });

  const toast = useToast();
  const queryClient = useQueryClient();

  const { data: events, isLoading } = useQuery({
    queryKey: ['admin-events'],
    queryFn: async () => {
      const res = await api.get('/events');
      return res.data.data.events;
    },
  });

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      editing ? api.patch(`/events/${editing._id}`, payload) : api.post('/events', payload),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['admin-events'] });
      queryClient.invalidateQueries({ queryKey: ['events'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
      toast.success(res.data.message);
      setModalOpen(false);
    },
    onError: (err) => toast.error('Save failed', err?.response?.data?.message || 'Check event fields.'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/events/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-events'] });
      queryClient.invalidateQueries({ queryKey: ['events'] });
      toast.info('Event deleted.');
      setDeleteTarget(null);
    },
  });

  const openCreate = () => {
    setEditing(null);
    const start = new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 16);
    const end = new Date(Date.now() + 5 * 86400000 + 7200000).toISOString().slice(0, 16);
    const deadline = new Date(Date.now() + 4 * 86400000).toISOString().slice(0, 16);
    setForm({
      title: '',
      description: '',
      category: 'Hackathon',
      venue: '',
      startDate: start,
      endDate: end,
      registrationDeadline: deadline,
      capacity: 100,
      organizer: 'CampusPlus Student Activities',
      bannerTone: 'sage',
    });
    setModalOpen(true);
  };

  const openEdit = (ev) => {
    setEditing(ev);
    setForm({
      title: ev.title,
      description: ev.description,
      category: ev.category,
      venue: ev.venue,
      startDate: new Date(ev.startDate).toISOString().slice(0, 16),
      endDate: new Date(ev.endDate).toISOString().slice(0, 16),
      registrationDeadline: new Date(ev.registrationDeadline).toISOString().slice(0, 16),
      capacity: ev.capacity,
      organizer: ev.organizer,
      bannerTone: ev.bannerTone || 'sage',
    });
    setModalOpen(true);
  };

  if (isLoading) return <CardSkeleton rows={5} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Event Management"
        subtitle="Create, schedule, and manage campus hackathons, workshops, and activities."
        actions={
          <Button leftIcon={<Plus className="h-4 w-4" />} onClick={openCreate}>
            Create event
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {(events || []).map((ev) => (
          <Card key={ev._id}>
            <CardContent className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <Badge variant="neutral">{ev.category}</Badge>
                  <h2 className="mt-1.5 font-heading text-base font-semibold text-ink-primary">
                    {ev.title}
                  </h2>
                </div>
                <Badge variant={ev.status === 'Upcoming' ? 'success' : 'neutral'}>
                  {ev.status}
                </Badge>
              </div>

              <p className="text-xs text-ink-secondary line-clamp-2">{ev.description}</p>

              <div className="flex items-center justify-between pt-2 border-t border-line-divider text-xs text-ink-muted">
                <span>
                  {ev.venue} · {ev.registeredCount}/{ev.capacity} registered
                </span>
                <div className="flex items-center gap-1">
                  <Button size="sm" variant="ghost" onClick={() => openEdit(ev)}>
                    <Edit3 className="h-4 w-4" />
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setDeleteTarget(ev)}>
                    <Trash2 className="h-4 w-4 text-status-error" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit event' : 'Create campus event'}
        size="lg"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveMutation.mutate({
              ...form,
              capacity: Number(form.capacity),
              startDate: new Date(form.startDate).toISOString(),
              endDate: new Date(form.endDate).toISOString(),
              registrationDeadline: new Date(form.registrationDeadline).toISOString(),
            });
          }}
          className="space-y-4"
        >
          <Input
            label="Event title"
            value={form.title}
            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            required
          />
          <Textarea
            label="Description"
            rows={3}
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            required
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Select
              label="Category"
              value={form.category}
              onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
              options={CATEGORIES.map((c) => ({ value: c, label: c }))}
            />
            <Input
              label="Venue"
              value={form.venue}
              onChange={(e) => setForm((p) => ({ ...p, venue: e.target.value }))}
              required
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Input
              label="Starts"
              type="datetime-local"
              value={form.startDate}
              onChange={(e) => setForm((p) => ({ ...p, startDate: e.target.value }))}
              required
            />
            <Input
              label="Ends"
              type="datetime-local"
              value={form.endDate}
              onChange={(e) => setForm((p) => ({ ...p, endDate: e.target.value }))}
              required
            />
            <Input
              label="Registration deadline"
              type="datetime-local"
              value={form.registrationDeadline}
              onChange={(e) => setForm((p) => ({ ...p, registrationDeadline: e.target.value }))}
              required
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Input
              label="Capacity"
              type="number"
              min={1}
              value={form.capacity}
              onChange={(e) => setForm((p) => ({ ...p, capacity: e.target.value }))}
            />
            <Input
              label="Organizer"
              value={form.organizer}
              onChange={(e) => setForm((p) => ({ ...p, organizer: e.target.value }))}
            />
            <Select
              label="Card tone"
              value={form.bannerTone}
              onChange={(e) => setForm((p) => ({ ...p, bannerTone: e.target.value }))}
              options={[
                { value: 'sage', label: 'Sage' },
                { value: 'blue', label: 'Soft Blue' },
                { value: 'lavender', label: 'Lavender' },
                { value: 'peach', label: 'Peach' },
                { value: 'amber', label: 'Amber' },
              ]}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saveMutation.isPending}>
              {editing ? 'Save changes' : 'Create event'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmationDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteMutation.mutate(deleteTarget._id)}
        loading={deleteMutation.isPending}
        title="Delete event?"
        description="This removes the event and all registrations."
        confirmLabel="Delete"
      />
    </div>
  );
}
