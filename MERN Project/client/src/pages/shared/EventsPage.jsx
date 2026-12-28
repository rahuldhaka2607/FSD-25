import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Calendar, CheckCircle2, MapPin, Sparkles, Users } from 'lucide-react';
import { api } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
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
  'Hackathon',
  'Coding Competition',
  'Photography',
  'Chess Tournament',
  'Technical Workshop',
  'Cultural Activity',
  'Seminar',
];

const BANNER_TONES = {
  sage: 'bg-brand-soft text-brand',
  blue: 'bg-accent-blue text-status-info',
  lavender: 'bg-accent-lavender text-ink-primary',
  peach: 'bg-accent-peach text-status-warning',
  amber: 'bg-accent-amber text-status-warning',
};

export default function EventsPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState('Upcoming');
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [participantsModalEvent, setParticipantsModalEvent] = useState(null);

  const toast = useToast();
  const queryClient = useQueryClient();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['events', category, search],
    queryFn: async () => {
      const res = await api.get('/events', { params: { category, search } });
      return res.data.data.events;
    },
  });

  const { data: participantsData, isLoading: participantsLoading } = useQuery({
    queryKey: ['event-participants', participantsModalEvent?._id],
    enabled: Boolean(participantsModalEvent && (user?.role === 'admin' || user?.role === 'faculty')),
    queryFn: async () => {
      const res = await api.get(`/events/${participantsModalEvent._id}/participants`);
      return res.data.data.participants;
    },
  });

  const registerMutation = useMutation({
    mutationFn: (id) => api.post(`/events/${id}/register`),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      queryClient.invalidateQueries({ queryKey: ['student-dashboard'] });
      toast.success(res.data.message);
    },
    onError: (err) => toast.error('Registration failed', err?.response?.data?.message || 'Unable to register.'),
  });

  const cancelMutation = useMutation({
    mutationFn: (id) => api.post(`/events/${id}/cancel`),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      toast.info(res.data.message);
    },
    onError: (err) => toast.error('Unable to cancel', err?.response?.data?.message || 'Please try again.'),
  });

  const events = useMemo(() => data || [], [data]);
  const visibleEvents = useMemo(() => {
    if (tab === 'My Registered') return events.filter((e) => e.isRegistered);
    if (tab === 'Completed') return events.filter((e) => e.status === 'Completed');
    return events.filter((e) => e.status === 'Upcoming');
  }, [events, tab]);

  if (isLoading) return <CardSkeleton rows={6} />;
  if (isError) return <ErrorState onRetry={refetch} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Campus Events"
        subtitle="Discover hackathons, technical workshops, coding contests, and student activities."
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {['Upcoming', 'My Registered', 'Completed'].map((item) => (
            <Button
              key={item}
              size="sm"
              variant={tab === item ? 'primary' : 'outline'}
              onClick={() => setTab(item)}
            >
              {item}
            </Button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:w-[440px]">
          <SearchBar value={search} onChange={setSearch} placeholder="Search events..." />
          <Select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            options={CATEGORIES.map((c) => ({ value: c, label: c === 'All' ? 'All categories' : c }))}
          />
        </div>
      </div>

      {visibleEvents.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="No events match your view"
          description="Explore upcoming campus events or switch tabs to see completed sessions."
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {visibleEvents.map((ev) => {
            const seatsFull = ev.registeredCount >= ev.capacity;
            const pct = Math.min(100, Math.round((ev.registeredCount / ev.capacity) * 100));
            const deadlinePassed = new Date() > new Date(ev.registrationDeadline);

            return (
              <Card key={ev._id} className="overflow-hidden flex flex-col justify-between">
                <div
                  className={`flex items-center justify-between px-6 py-4 ${
                    BANNER_TONES[ev.bannerTone] || BANNER_TONES.sage
                  }`}
                >
                  <span className="text-xs font-semibold uppercase tracking-wider">
                    {ev.category}
                  </span>
                  <Badge variant={ev.status === 'Completed' ? 'neutral' : 'primary'}>
                    {ev.status}
                  </Badge>
                </div>

                <CardContent className="flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <h2 className="font-heading text-lg font-semibold text-ink-primary">
                      {ev.title}
                    </h2>
                    <p className="text-sm text-ink-secondary line-clamp-3">{ev.description}</p>
                  </div>

                  <div className="space-y-2 text-xs text-ink-secondary">
                    <p className="flex items-center gap-2">
                      <Calendar className="h-3.5 w-3.5 text-brand shrink-0" />
                      <span>
                        {new Date(ev.startDate).toLocaleString('en-IN', {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                          timeZone: 'Asia/Kolkata',
                        })}
                      </span>
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-brand shrink-0" />
                      <span>{ev.venue} · {ev.organizer}</span>
                    </p>

                    <div className="pt-1">
                      <div className="flex justify-between text-[11px] text-ink-muted mb-1">
                        <span>Registration capacity</span>
                        <span>
                          {ev.registeredCount} / {ev.capacity} registered
                        </span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-surface-secondary">
                        <div className="h-full bg-brand" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-line-divider">
                    <span className="text-[11px] text-ink-muted">
                      Deadline:{' '}
                      {new Date(ev.registrationDeadline).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                      })}
                    </span>

                    <div className="flex items-center gap-2">
                      {(user?.role === 'admin' || user?.role === 'faculty') && (
                        <Button
                          variant="ghost"
                          size="sm"
                          leftIcon={<Users className="h-3.5 w-3.5" />}
                          onClick={() => setParticipantsModalEvent(ev)}
                        >
                          Participants
                        </Button>
                      )}

                      {ev.status === 'Upcoming' && (
                        ev.isRegistered ? (
                          <div className="flex items-center gap-2">
                            <Badge variant="success">
                              <CheckCircle2 className="h-3 w-3" /> Registered
                            </Badge>
                            <Button
                              variant="outline"
                              size="sm"
                              loading={cancelMutation.isPending}
                              onClick={() => cancelMutation.mutate(ev._id)}
                            >
                              Cancel
                            </Button>
                          </div>
                        ) : (
                          <Button
                            size="sm"
                            disabled={seatsFull || deadlinePassed}
                            loading={registerMutation.isPending}
                            onClick={() => registerMutation.mutate(ev._id)}
                          >
                            {seatsFull ? 'Full' : deadlinePassed ? 'Closed' : 'Register'}
                          </Button>
                        )
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(participantsModalEvent)}
        onClose={() => setParticipantsModalEvent(null)}
        title={`Participants — ${participantsModalEvent?.title || ''}`}
        description="Registered campus members for this event"
      >
        {participantsLoading ? (
          <CardSkeleton rows={4} />
        ) : !participantsData?.length ? (
          <p className="py-6 text-center text-sm text-ink-secondary">
            No participants registered yet.
          </p>
        ) : (
          <ul className="divide-y divide-line-divider">
            {participantsData.map((p) => (
              <li key={p._id} className="flex items-center justify-between py-2.5 text-sm">
                <div>
                  <p className="font-medium text-ink-primary">{p.user?.fullName}</p>
                  <p className="text-xs text-ink-muted">{p.user?.email}</p>
                </div>
                <Badge variant="neutral">{p.user?.studentId || p.user?.role}</Badge>
              </li>
            ))}
          </ul>
        )}
      </Modal>
    </div>
  );
}
