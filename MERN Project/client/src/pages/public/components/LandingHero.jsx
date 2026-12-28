import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CalendarCheck2,
  CheckCircle2,
  ClipboardList,
  Clock,
  Database,
  FileCheck2,
  LayoutDashboard,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/utils/cn';

const PREVIEW_TABS = {
  student: {
    label: 'Student View',
    context: 'Workspace Preview · Semester V · CSE-A',
    navActive: 'Overview',
    navItems: [
      { label: 'Overview', icon: LayoutDashboard, active: true },
      { label: 'Attendance', icon: CalendarCheck2 },
      { label: 'Assignments', icon: ClipboardList },
      { label: 'Study Resources', icon: BookOpen },
      { label: 'Timetable', icon: Calendar },
    ],
    cards: [
      {
        label: 'Overall Attendance',
        value: '84.2%',
        hint: 'Healthy academic standing',
        hintTone: 'text-status-success',
        bg: 'bg-brand-soft',
      },
      {
        label: 'Pending Assignments',
        value: '2 Due',
        hint: 'Next due in 3 days',
        hintTone: 'text-ink-secondary',
        bg: 'bg-accent-blue',
      },
      {
        label: "Today's Classes",
        value: '5 Slots',
        hint: 'IST live schedule active',
        hintTone: 'text-ink-secondary',
        bg: 'bg-accent-amber',
      },
    ],
    leftTitle: 'Subject Attendance',
    leftRows: [
      { name: 'Full Stack Development', code: 'BCS-503', pct: 88, tone: 'bg-brand' },
      { name: 'Operating Systems', code: 'BCS-502', pct: 82, tone: 'bg-status-info' },
      { name: 'Database Management Systems', code: 'BCS-505', pct: 79, tone: 'bg-status-success' },
    ],
    rightTitle: "Today's Schedule (IST)",
    rightRows: [
      { time: '09:30 AM', title: 'Advanced Data Structures', meta: 'CS-204', status: 'Completed' },
      { time: '11:10 AM', title: 'Full Stack Development', meta: 'Lab 3', status: 'In progress' },
      { time: '01:40 PM', title: 'Operating Systems', meta: 'CS-108', status: 'Upcoming' },
    ],
  },
  faculty: {
    label: 'Faculty View',
    context: 'Faculty Workspace · Assigned Sections',
    navActive: 'Attendance',
    navItems: [
      { label: 'Overview', icon: LayoutDashboard },
      { label: 'Attendance', icon: CalendarCheck2, active: true },
      { label: 'Assignments', icon: ClipboardList },
      { label: 'Study Resources', icon: BookOpen },
      { label: 'Students & Reports', icon: Users },
    ],
    cards: [
      {
        label: 'Assigned Classes',
        value: '4 Sections',
        hint: 'BCS-503 & BCS-505',
        hintTone: 'text-brand',
        bg: 'bg-brand-soft',
      },
      {
        label: 'Pending Grading',
        value: '2 Ready',
        hint: 'Submissions awaiting marks',
        hintTone: 'text-ink-secondary',
        bg: 'bg-accent-blue',
      },
      {
        label: 'Enrolled Students',
        value: '30 Active',
        hint: 'CSV exports enabled',
        hintTone: 'text-ink-secondary',
        bg: 'bg-accent-lavender',
      },
    ],
    leftTitle: 'Recent Attendance Sessions',
    leftRows: [
      { name: 'DBMS · CSE-A (16/18 Present)', code: 'Period 3', pct: 89, tone: 'bg-brand' },
      { name: 'Full Stack · CSE-A (17/18 Present)', code: 'Period 1', pct: 94, tone: 'bg-status-success' },
      { name: 'DBMS · CSE-B (14/18 Present)', code: 'Period 2', pct: 78, tone: 'bg-status-info' },
    ],
    rightTitle: 'Evaluation Queue',
    rightRows: [
      { time: 'Submitted', title: 'REST API Design Lab', meta: 'CSE-A · Ananya Verma', status: 'Review' },
      { time: 'Submitted', title: 'REST API Design Lab', meta: 'CSE-A · Karan Malhotra', status: 'Review' },
      { time: 'Graded', title: 'ER Modeling Portfolio', meta: '19/20 Awarded', status: 'Completed' },
    ],
  },
  admin: {
    label: 'Admin View',
    context: 'Administrator Console · Governance & Setup',
    navActive: 'Timetable',
    navItems: [
      { label: 'Overview', icon: LayoutDashboard },
      { label: 'Users & Approvals', icon: UserCheck },
      { label: 'Academic Setup', icon: BookOpen },
      { label: 'Timetable', icon: Calendar, active: true },
      { label: 'Reports & Logs', icon: FileCheck2 },
    ],
    cards: [
      {
        label: 'Pending Approvals',
        value: '1 Faculty',
        hint: 'Requires admin review',
        hintTone: 'text-status-warning',
        bg: 'bg-accent-amber',
      },
      {
        label: 'Conflict Guard',
        value: 'Active',
        hint: 'Faculty, room & section checks',
        hintTone: 'text-status-success',
        bg: 'bg-brand-soft',
      },
      {
        label: 'Audit Trail',
        value: 'Logged',
        hint: 'Activity logs tracked',
        hintTone: 'text-ink-secondary',
        bg: 'bg-accent-peach',
      },
    ],
    leftTitle: 'Subject Enrolment Coverage',
    leftRows: [
      { name: 'Advanced Data Structures (BCS-501)', code: '30/30', pct: 100, tone: 'bg-brand' },
      { name: 'Full Stack Development (BCS-503)', code: '30/30', pct: 100, tone: 'bg-status-info' },
      { name: 'Database Management Systems (BCS-505)', code: '30/30', pct: 100, tone: 'bg-status-success' },
    ],
    rightTitle: 'Governance Highlights',
    rightRows: [
      { time: 'Protected', title: 'Demo Admin Isolation', meta: 'Non-demo records locked', status: 'Completed' },
      { time: 'Conflict Check', title: 'Mon–Sat Timetable Grid', meta: 'Zero overlap verified', status: 'In progress' },
      { time: 'Persistent', title: 'MongoDB GridFS Storage', meta: 'PDF & avatar uploads', status: 'Completed' },
    ],
  },
};

const ARCHITECTURE_PILLARS = [
  { icon: Database, label: '21 Mongoose Models' },
  { icon: ShieldCheck, label: 'JWT + Role-Scoped API' },
  { icon: Clock, label: 'Asia/Kolkata Live Schedule' },
  { icon: FileCheck2, label: 'Persistent PDF & File Storage' },
];

export function LandingHero({ onDemoLogin, demoLoadingRole, apiWaking }) {
  const [previewRole, setPreviewRole] = useState('student');
  const activePreview = PREVIEW_TABS[previewRole];

  return (
    <section id="home" className="relative overflow-hidden py-12 sm:py-16 lg:py-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[500px] bg-[radial-gradient(ellipse_at_top,_var(--brand-soft)_0%,_transparent_68%)] opacity-65"
      />

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="mx-auto max-w-3xl text-center"
        >
          <Badge variant="primary" className="mb-4 px-3 py-1.5 text-xs font-semibold">
            Simple. Connected. Academic.
          </Badge>

          <h1 className="font-heading text-[40px] leading-[1.1] sm:text-[52px] lg:text-[58px] font-bold tracking-tight text-ink-primary">
            Your campus, beautifully connected.
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-base sm:text-lg text-ink-secondary leading-relaxed">
            Manage attendance, assignments, learning resources and campus activities from one
            simple, organised workspace.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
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
            className="mt-7 flex flex-wrap items-center justify-center gap-2.5 text-xs text-ink-secondary"
          >
            <span className="font-medium text-ink-muted mr-1">Instant demo workspace:</span>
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

          {demoLoadingRole && apiWaking && (
            <p className="mt-3 text-xs text-brand font-medium">
              Waking up the free-tier API service — the first request may take a few seconds.
            </p>
          )}
        </motion.div>

        {/* Interactive Multi-Role Workspace Preview */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.08 }}
          className="mt-11 rounded-[20px] border border-line bg-surface p-3 sm:p-5 shadow-elevated"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line-divider pb-3 px-2">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-line" />
              <span className="h-2.5 w-2.5 rounded-full bg-line" />
              <span className="h-2.5 w-2.5 rounded-full bg-line" />
              <span className="ml-2 text-xs font-medium text-ink-muted">
                {activePreview.context}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Workspace role preview">
              {Object.entries(PREVIEW_TABS).map(([key, item]) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={previewRole === key}
                  onClick={() => setPreviewRole(key)}
                  className={cn(
                    'rounded-lg px-2.5 py-1 text-xs font-medium transition-colors',
                    previewRole === key
                      ? 'bg-brand-soft text-brand font-semibold'
                      : 'text-ink-secondary hover:bg-surface-secondary hover:text-ink-primary'
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Left mock rail */}
            <div className="hidden lg:flex lg:col-span-3 flex-col justify-between rounded-card border border-line-divider bg-surface-sidebar p-4">
              <div className="space-y-1.5">
                {activePreview.navItems.map((item) => {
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
                <p className="font-semibold text-ink-primary flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                  <span>Interactive Demo</span>
                </p>
                <p className="mt-0.5 text-ink-muted">Click any role above to test live data.</p>
              </div>
            </div>

            {/* Main preview */}
            <div className="lg:col-span-9 space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {activePreview.cards.map((card) => (
                  <div key={card.label} className={cn('rounded-card border border-line p-4', card.bg)}>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
                      {card.label}
                    </p>
                    <p className="mt-1.5 font-heading text-2xl font-bold text-ink-primary">
                      {card.value}
                    </p>
                    <p className={cn('mt-1 text-xs font-medium', card.hintTone)}>{card.hint}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-card border border-line-divider bg-surface p-4">
                  <p className="font-heading text-sm font-semibold text-ink-primary">
                    {activePreview.leftTitle}
                  </p>
                  <div className="mt-3 space-y-3">
                    {activePreview.leftRows.map((row) => (
                      <div key={row.name}>
                        <div className="flex items-center justify-between text-xs gap-2">
                          <span className="truncate font-medium text-ink-primary">{row.name}</span>
                          <span className="shrink-0 font-semibold text-ink-secondary">
                            {row.pct}%
                          </span>
                        </div>
                        <div className="mt-1.5 h-2 rounded-full bg-surface-secondary overflow-hidden">
                          <div className={cn('h-full rounded-full', row.tone)} style={{ width: `${row.pct}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-card border border-line-divider bg-surface p-4">
                  <p className="font-heading text-sm font-semibold text-ink-primary">
                    {activePreview.rightTitle}
                  </p>
                  <div className="mt-3 space-y-2.5">
                    {activePreview.rightRows.map((slot) => (
                      <div
                        key={`${slot.title}-${slot.meta}`}
                        className="flex items-center justify-between gap-2 rounded-control bg-surface-secondary/60 px-3 py-2 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-medium text-ink-primary">{slot.title}</p>
                          <p className="mt-0.5 flex items-center gap-1.5 text-ink-muted">
                            <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                            <span className="truncate">
                              {slot.time} · {slot.meta}
                            </span>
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
        </motion.div>

        {/* Factual Engineering Specs Bar */}
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {ARCHITECTURE_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.label}
                className="flex items-center justify-center gap-2 rounded-control border border-line bg-surface px-3 py-2.5 text-xs font-medium text-ink-secondary shadow-soft"
              >
                <Icon className="h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
                <span className="truncate">{pillar.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
