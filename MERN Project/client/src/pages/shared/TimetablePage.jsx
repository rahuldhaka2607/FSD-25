import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Calendar, Clock, Coffee, MapPin, User } from 'lucide-react';
import { api } from '@/services/api';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { CardSkeleton } from '@/components/ui/LoadingSkeleton';
import { cn } from '@/utils/cn';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function toMinutes(hhmm) {
  const [h, m] = String(hhmm || '00:00').split(':').map(Number);
  return h * 60 + m;
}

function getLiveClockIST() {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    weekday: 'long',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date());
  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return {
    todayDay: map.weekday,
    currentTime: `${map.hour}:${map.minute}`,
    minutesNow: Number(map.hour) * 60 + Number(map.minute),
  };
}

export default function TimetablePage() {
  const [clock, setClock] = useState(getLiveClockIST);
  const [selectedDay, setSelectedDay] = useState(() =>
    DAYS.includes(getLiveClockIST().todayDay) ? getLiveClockIST().todayDay : 'Monday'
  );

  useEffect(() => {
    const timer = window.setInterval(() => setClock(getLiveClockIST()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['timetable'],
    queryFn: async () => {
      const res = await api.get('/timetable');
      return res.data.data;
    },
  });

  const slots = useMemo(() => data?.slots || [], [data]);

  const byDay = useMemo(() => {
    const grouped = Object.fromEntries(DAYS.map((d) => [d, []]));
    for (const s of slots) {
      if (grouped[s.dayOfWeek]) grouped[s.dayOfWeek].push(s);
    }
    for (const d of DAYS) {
      grouped[d].sort((a, b) => toMinutes(a.startTime) - toMinutes(b.startTime));
    }
    return grouped;
  }, [slots]);

  const todaySlots = useMemo(() => byDay[clock.todayDay] || [], [byDay, clock.todayDay]);

  const currentOrNextInfo = useMemo(() => {
    const teaching = todaySlots.filter((s) => !s.isBreak);
    const active = teaching.find(
      (s) => toMinutes(s.startTime) <= clock.minutesNow && clock.minutesNow < toMinutes(s.endTime)
    );
    const upcoming = teaching.find((s) => toMinutes(s.startTime) > clock.minutesNow);
    const minsUntilNext = upcoming ? toMinutes(upcoming.startTime) - clock.minutesNow : null;
    return { active, upcoming, minsUntilNext };
  }, [todaySlots, clock.minutesNow]);

  if (isLoading) return <CardSkeleton rows={6} />;
  if (isError) return <ErrorState onRetry={refetch} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Timetable"
        subtitle={`Weekly schedule (Monday to Saturday) · Campus time ${clock.currentTime} IST`}
        actions={<Badge variant="primary">Asia/Kolkata</Badge>}
      />

      {/* Live today status banner */}
      <Card tone="sage">
        <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand">
              {clock.todayDay} · Live Status
            </p>
            {currentOrNextInfo.active ? (
              <p className="mt-1 font-heading text-base font-semibold text-ink-primary">
                Current class: {currentOrNextInfo.active.subject?.name} (
                {currentOrNextInfo.active.startTime}–{currentOrNextInfo.active.endTime})
                {currentOrNextInfo.active.room ? ` · Room ${currentOrNextInfo.active.room}` : ''}
              </p>
            ) : currentOrNextInfo.upcoming ? (
              <p className="mt-1 font-heading text-base font-semibold text-ink-primary">
                Next class: {currentOrNextInfo.upcoming.subject?.name} in{' '}
                {currentOrNextInfo.minsUntilNext} min ({currentOrNextInfo.upcoming.startTime})
              </p>
            ) : (
              <p className="mt-1 font-heading text-base font-semibold text-ink-primary">
                {todaySlots.length > 0
                  ? 'All classes for today have concluded.'
                  : 'No classes scheduled for today.'}
              </p>
            )}
          </div>
          {currentOrNextInfo.upcoming && currentOrNextInfo.active && (
            <Badge variant="info">
              Next: {currentOrNextInfo.upcoming.subject?.code} in {currentOrNextInfo.minsUntilNext}m
            </Badge>
          )}
        </CardContent>
      </Card>

      {slots.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No timetable published yet"
          description="Your weekly timetable will appear here once configured by administration."
        />
      ) : (
        <>
          {/* Mobile Day Picker + Agenda View */}
          <div className="lg:hidden space-y-4">
            <div className="flex gap-2 overflow-x-auto pb-1">
              {DAYS.map((day) => (
                <Button
                  key={day}
                  size="sm"
                  variant={selectedDay === day ? 'primary' : 'outline'}
                  onClick={() => setSelectedDay(day)}
                >
                  {day.slice(0, 3)}
                </Button>
              ))}
            </div>

            <div className="space-y-3">
              {(byDay[selectedDay] || []).map((slot) => {
                const isLive =
                  selectedDay === clock.todayDay &&
                  !slot.isBreak &&
                  toMinutes(slot.startTime) <= clock.minutesNow &&
                  clock.minutesNow < toMinutes(slot.endTime);
                return <TimetableSlotCard key={slot._id} slot={slot} isLive={isLive} />;
              })}
            </div>
          </div>

          {/* Desktop 6-Column Weekly Grid */}
          <div className="hidden lg:grid grid-cols-6 gap-4">
            {DAYS.map((day) => {
              const isToday = day === clock.todayDay;
              return (
                <div key={day} className="space-y-3">
                  <div
                    className={cn(
                      'rounded-control border px-3 py-2 text-center',
                      isToday
                        ? 'border-brand/30 bg-brand-soft text-brand font-semibold'
                        : 'border-line bg-surface text-ink-primary font-semibold'
                    )}
                  >
                    <p className="font-heading text-sm">{day}</p>
                  </div>

                  <div className="space-y-2.5">
                    {(byDay[day] || []).length === 0 ? (
                      <p className="rounded-control border border-dashed border-line p-4 text-center text-xs text-ink-muted">
                        No slots
                      </p>
                    ) : (
                      byDay[day].map((slot) => {
                        const isLive =
                          isToday &&
                          !slot.isBreak &&
                          toMinutes(slot.startTime) <= clock.minutesNow &&
                          clock.minutesNow < toMinutes(slot.endTime);
                        return <TimetableSlotCard key={slot._id} slot={slot} isLive={isLive} compact />;
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

function TimetableSlotCard({ slot, isLive, compact = false }) {
  if (slot.isBreak) {
    return (
      <div className="flex items-center justify-between gap-2 rounded-control border border-dashed border-line bg-surface-secondary/60 px-3 py-2 text-xs text-ink-muted">
        <span className="inline-flex items-center gap-1.5 font-medium">
          <Coffee className="h-3.5 w-3.5" aria-hidden="true" />
          {slot.breakLabel || 'Break'}
        </span>
        <span>
          {slot.startTime}–{slot.endTime}
        </span>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'rounded-card border p-3.5 transition-all',
        isLive
          ? 'border-brand bg-brand-soft/50 shadow-soft'
          : 'border-line bg-surface'
      )}
    >
      <div className="flex items-center justify-between gap-1.5">
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand">
          <Clock className="h-3 w-3" aria-hidden="true" />
          {slot.startTime}–{slot.endTime}
        </span>
        {isLive && <Badge variant="primary">Live</Badge>}
      </div>

      <p className={cn('mt-1.5 font-heading font-semibold text-ink-primary', compact ? 'text-xs' : 'text-sm')}>
        {slot.subject?.name}
      </p>
      <p className="text-[11px] text-ink-muted">{slot.subject?.code}</p>

      <div className="mt-2.5 space-y-1 text-[11px] text-ink-secondary">
        {slot.faculty?.fullName && (
          <p className="flex items-center gap-1.5 truncate">
            <User className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span className="truncate">{slot.faculty.fullName}</span>
          </p>
        )}
        {slot.room && (
          <p className="flex items-center gap-1.5">
            <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>{slot.room}</span>
          </p>
        )}
      </div>
    </div>
  );
}
