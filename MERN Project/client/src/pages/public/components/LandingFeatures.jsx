import {
  BookOpen,
  CalendarCheck2,
  ClipboardList,
  GraduationCap,
  Layers,
  Sparkles,
  Users,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';

const coreModules = [
  {
    icon: CalendarCheck2,
    title: 'Attendance management',
    tone: 'bg-brand-soft text-brand',
    description:
      'Track daily class sessions, monitor subject-wise percentages against a 75% goal, and view how upcoming classes shape your standing.',
  },
  {
    icon: ClipboardList,
    title: 'Assignment tracking',
    tone: 'bg-accent-blue text-status-info',
    description:
      'Stay ahead of submission deadlines, upload coursework securely, track late or graded status, and review faculty feedback in one place.',
  },
  {
    icon: BookOpen,
    title: 'Digital study resources',
    tone: 'bg-accent-lavender text-ink-primary',
    description:
      'Browse notes, lab manuals, presentations, and previous-year question papers filtered by semester and subject with personal bookmarks.',
  },
  {
    icon: Sparkles,
    title: 'Campus events',
    tone: 'bg-accent-peach text-status-warning',
    description:
      'Discover hackathons, technical workshops, coding competitions, and cultural seminars with instant registration and capacity updates.',
  },
];

export function LandingFeatures() {
  return (
    <>
      <section id="features" className="py-16 sm:py-20 border-t border-line-divider">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-brand">
              Core Capabilities
            </p>
            <h2 className="mt-2 font-heading text-2xl sm:text-3xl font-bold text-ink-primary">
              Everything you need for campus life.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-ink-secondary">
              Designed to keep daily academic routines calm, structured, and transparent across
              every semester.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {coreModules.map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.title} className="h-full hover:border-brand/40 transition-colors">
                  <CardContent className="flex h-full flex-col">
                    <div
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${item.tone}`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 font-heading text-base font-semibold text-ink-primary">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm text-ink-secondary leading-relaxed">
                      {item.description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      <section id="about" className="py-16 sm:py-20 bg-surface-secondary/50 border-t border-line-divider">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-brand">
              Built for Every Role
            </p>
            <h2 className="mt-2 font-heading text-2xl sm:text-3xl font-bold text-ink-primary">
              Tailored workspaces for students, faculty, and coordinators.
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
                    <GraduationCap className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-heading text-lg font-semibold text-ink-primary">
                      Student experience
                    </h3>
                    <p className="text-xs text-ink-muted">Your learning, all in one place.</p>
                  </div>
                </div>
                <ul className="space-y-2.5 text-sm text-ink-secondary">
                  <li className="flex items-start gap-2">
                    <Layers className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                    <span>Personal attendance calculator with safe-leave and catch-up insights.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Layers className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                    <span>Monday to Saturday timetable with live current-class highlighting.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Layers className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                    <span>Bookmarks, assignment feedback history, and Ctrl+K global search.</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-blue text-status-info">
                    <Users className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-heading text-lg font-semibold text-ink-primary">
                      Faculty experience
                    </h3>
                    <p className="text-xs text-ink-muted">Focused tools for assigned classes.</p>
                  </div>
                </div>
                <ul className="space-y-2.5 text-sm text-ink-secondary">
                  <li className="flex items-start gap-2">
                    <Layers className="mt-0.5 h-4 w-4 shrink-0 text-status-info" />
                    <span>Quick session-based attendance marking with Mark All Present & CSV export.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Layers className="mt-0.5 h-4 w-4 shrink-0 text-status-info" />
                    <span>Create assignments, attach reference files, grade submissions, and add notes.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Layers className="mt-0.5 h-4 w-4 shrink-0 text-status-info" />
                    <span>Upload study materials and publish department or section announcements.</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </>
  );
}
