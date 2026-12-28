import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CalendarCheck2,
  CheckCircle2,
  ClipboardList,
  Clock,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

const previewSubjects = [
  { name: 'Full Stack Development', code: 'BCS-501', pct: 88, tone: 'bg-brand' },
  { name: 'Operating Systems', code: 'BCS-502', pct: 82, tone: 'bg-status-info' },
  { name: 'Database Management Systems', code: 'BCS-503', pct: 79, tone: 'bg-status-success' },
];

const previewSchedule = [
  { time: '09:30 AM', subject: 'Advanced Data Structures', room: 'CS-204', status: 'Completed' },
  { time: '11:10 AM', subject: 'Full Stack Development', room: 'Lab 3', status: 'In progress' },
  { time: '01:40 PM', subject: 'Operating Systems', room: 'CS-108', status: 'Upcoming' },
];

export function LandingHero({ onDemoLogin, demoLoadingRole }) {
  return (
    <section id="home" className="relative overflow-hidden py-14 sm:py-20 lg:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[540px] bg-[radial-gradient(ellipse_at_top,_var(--brand-soft)_0%,_transparent_68%)] opacity-65"
      />

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <Badge variant="primary" className="mb-5 px-3 py-1.5 text-xs font-semibold">
            Simple. Connected. Academic.
          </Badge>

          <h1 className="font-heading text-[40px] leading-[1.12] sm:text-[52px] lg:text-[60px] font-bold tracking-tight text-ink-primary">
            Your campus, beautifully connected.
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base sm:text-lg text-ink-secondary leading-relaxed">
            Manage attendance, assignments, learning resources and campus activities from one
            simple, organised workspace.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <Link to="/register">
              <Button size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
                Get started
              </Button>
            </Link>
            <a href="#demo-access">
              <Button variant="outline" size="lg">
                Explore demo
              </Button>
            </a>
          </div>

          <div
            id="demo-access"
            className="mt-8 flex flex-wrap items-center justify-center gap-2.5 text-xs text-ink-secondary"
          >
            <span className="font-medium text-ink-muted mr-1">Instant demo preview:</span>
            <Button
              variant="secondary"
              size="sm"
              loading={demoLoadingRole === 'student'}
              onClick={() => onDemoLogin?.('student')}
            >
              Explore as Student
            </Button>
            <Button
              variant="secondary"
              size="sm"
              loading={demoLoadingRole === 'faculty'}
              onClick={() => onDemoLogin?.('faculty')}
            >
              Explore as Faculty
            </Button>
            <Button
              variant="secondary"
              size="sm"
              loading={demoLoadingRole === 'admin'}
              onClick={() => onDemoLogin?.('admin')}
            >
              Explore as Administrator
            </Button>
          </div>
        </div>

        {/* Workspace Preview */}
        <div className="mt-14 rounded-[20px] border border-line bg-surface p-3 sm:p-5 shadow-elevated">
          <div className="flex items-center justify-between border-b border-line-divider pb-3 px-2">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-border-color bg-line" />
              <span className="h-2.5 w-2.5 rounded-full bg-line" />
              <span className="h-2.5 w-2.5 rounded-full bg-line" />
              <span className="ml-2 text-xs font-medium text-ink-muted">
                Workspace Preview · Semester V · CSE-A
              </span>
            </div>
            <Badge variant="success" dot>
              Sample Interface
            </Badge>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Left mock rail */}
            <div className="hidden lg:flex lg:col-span-3 flex-col justify-between rounded-card border border-line-divider bg-surface-sidebar p-4">
              <div className="space-y-1.5">
                {[
                  { label: 'Overview', icon: Sparkles, active: true },
                  { label: 'Attendance', icon: CalendarCheck2 },
                  { label: 'Assignments', icon: ClipboardList },
                  { label: 'Study Resources', icon: BookOpen },
                  { label: 'Timetable', icon: Calendar },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className={
                        item.active
                          ? 'flex items-center gap-2.5 rounded-control bg-brand-soft px-3 py-2 text-xs font-semibold text-brand'
                          : 'flex items-center gap-2.5 rounded-control px-3 py-2 text-xs font-medium text-ink-secondary'
                      }
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      <span>{item.label}</span>
                    </div>
                  );
                })}
              </div>
              <div className="rounded-control border border-line-divider bg-surface p-3 text-xs">
                <p className="font-semibold text-ink-primary">Attendance Target</p>
                <p className="mt-0.5 text-ink-muted">Goal set to 75% · On track</p>
              </div>
            </div>

            {/* Main preview */}
            <div className="lg:col-span-9 space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-card border border-brand/15 bg-brand-soft/60 p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
                    Overall Attendance
                  </p>
                  <p className="mt-1.5 font-heading text-2xl font-bold text-ink-primary">84.2%</p>
                  <p className="mt-1 text-xs text-status-success font-medium">
                    Healthy academic standing
                  </p>
                </div>
                <div className="rounded-card border border-line bg-accent-blue/75 p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
                    Pending Assignments
                  </p>
                  <p className="mt-1.5 font-heading text-2xl font-bold text-ink-primary">2 Due</p>
                  <p className="mt-1 text-xs text-ink-secondary">Next due in 3 days</p>
                </div>
                <div className="rounded-card border border-line bg-accent-amber/75 p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
                    Today&apos;s Classes
                  </p>
                  <p className="mt-1.5 font-heading text-2xl font-bold text-ink-primary">5 Slots</p>
                  <p className="mt-1 text-xs text-ink-secondary">Next in 18 minutes</p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-card border border-line-divider bg-surface p-4">
                  <p className="font-heading text-sm font-semibold text-ink-primary">
                    Subject Attendance
                  </p>
                  <div className="mt-3 space-y-3">
                    {previewSubjects.map((sub) => (
                      <div key={sub.code}>
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-ink-primary">{sub.name}</span>
                          <span className="font-semibold text-ink-secondary">{sub.pct}%</span>
                        </div>
                        <div className="mt-1.5 h-2 rounded-full bg-surface-secondary overflow-hidden">
                          <div className={`h-full rounded-full ${sub.tone}`} style={{ width: `${sub.pct}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-card border border-line-divider bg-surface p-4">
                  <p className="font-heading text-sm font-semibold text-ink-primary">
                    Today&apos;s Schedule
                  </p>
                  <div className="mt-3 space-y-2.5">
                    {previewSchedule.map((slot) => (
                      <div
                        key={slot.time}
                        className="flex items-center justify-between gap-2 rounded-control bg-surface-secondary/60 px-3 py-2 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-medium text-ink-primary">{slot.subject}</p>
                          <p className="mt-0.5 flex items-center gap-1.5 text-ink-muted">
                            <Clock className="h-3 w-3" aria-hidden="true" />
                            <span>{slot.time} · {slot.room}</span>
                          </p>
                        </div>
                        {slot.status === 'Completed' ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-status-success" />
                        ) : (
                          <Badge variant={slot.status === 'In progress' ? 'primary' : 'neutral'}>
                            {slot.status}
                          </Badge>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
