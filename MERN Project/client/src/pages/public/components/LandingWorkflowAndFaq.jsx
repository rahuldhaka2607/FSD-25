import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { cn } from '@/utils/cn';

const steps = [
  {
    step: '01',
    title: 'Organise departments & sections',
    description:
      'Administrators configure departments, semesters, subjects, and conflict-free timetables in minutes.',
  },
  {
    step: '02',
    title: 'Conduct daily classes effortlessly',
    description:
      'Faculty record attendance, publish assignments, grade submissions, and share curated study resources.',
  },
  {
    step: '03',
    title: 'Stay connected as a student',
    description:
      'Students check live schedules, monitor their 75% attendance target, submit work, and join campus events.',
  },
];

const faqs = [
  {
    q: 'How do students, faculty, and administrators get access?',
    a: 'Students can register directly and log in right away. Faculty accounts require administrator approval before accessing class tools, and administrator accounts are securely provisioned.',
  },
  {
    q: 'How does the attendance target calculator work?',
    a: 'CampusPlus tracks conducted and attended classes per subject and overall. Against your configured target (75% by default), it shows how many upcoming classes you need to attend or can safely miss.',
  },
  {
    q: 'Can I preview CampusPlus without creating an account?',
    a: 'Yes. Use the Explore as Student, Explore as Faculty, or Explore as Administrator buttons above to try isolated demonstration accounts preloaded with sample academic data.',
  },
  {
    q: 'Are uploaded assignments and study resources persisted safely?',
    a: 'Yes. Uploaded documents are validated for size and file type and saved using persistent storage rather than temporary browser storage.',
  },
  {
    q: 'Does CampusPlus support dark mode and mobile screens?',
    a: 'Yes. You can switch between Light, Dark, and System themes anytime, and every dashboard view adapts cleanly to mobile, tablet, and desktop viewports.',
  },
];

export function LandingWorkflowAndFaq({ onDemoLogin, demoLoadingRole }) {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <>
      <section className="py-16 sm:py-20 border-t border-line-divider">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-brand">
              Workflow
            </p>
            <h2 className="mt-2 font-heading text-2xl sm:text-3xl font-bold text-ink-primary">
              How CampusPlus works.
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
            {steps.map((item) => (
              <Card key={item.step} className="h-full">
                <CardContent>
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand-soft font-heading text-xs font-bold text-brand">
                    {item.step}
                  </span>
                  <h3 className="mt-4 font-heading text-base font-semibold text-ink-primary">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-ink-secondary leading-relaxed">
                    {item.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" className="py-16 sm:py-20 bg-surface-secondary/50 border-t border-line-divider">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-brand">FAQ</p>
            <h2 className="mt-2 font-heading text-2xl sm:text-3xl font-bold text-ink-primary">
              Frequently asked questions.
            </h2>
          </div>

          <div className="mt-10 space-y-3">
            {faqs.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-card border border-line bg-surface overflow-hidden shadow-soft"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-heading text-sm sm:text-base font-semibold text-ink-primary hover:bg-surface-secondary/40 transition-colors"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={cn(
                        'h-4 w-4 shrink-0 text-ink-muted transition-transform duration-200',
                        isOpen && 'rotate-180'
                      )}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-line-divider px-5 py-4 text-sm text-ink-secondary leading-relaxed">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20 border-t border-line-divider">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="rounded-[20px] border border-brand/20 bg-brand-soft/65 p-8 sm:p-12 text-center">
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-ink-primary">
              Ready for a calmer academic workflow?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm sm:text-base text-ink-secondary">
              Create your student account or launch the interactive student demo to explore
              attendance, assignments, timetables, and resources.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link to="/register">
                <Button size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
                  Get started
                </Button>
              </Link>
              <Button
                variant="outline"
                size="lg"
                loading={demoLoadingRole === 'student'}
                onClick={() => onDemoLogin?.('student')}
              >
                Try Student Demo
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
