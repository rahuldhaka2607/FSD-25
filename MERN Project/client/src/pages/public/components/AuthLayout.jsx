import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { ThemeToggle } from '@/components/ui/ThemeToggle';

export function AuthLayout({ title, subtitle, children, footer = null }) {
  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink-primary">
      <header className="flex h-16 items-center justify-between px-4 sm:px-8 border-b border-line-divider bg-surface/70 backdrop-blur-sm">
        <Link to="/" className="inline-flex items-center gap-3">
          <Logo size="sm" />
        </Link>
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-secondary hover:text-ink-primary"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to home</span>
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:py-14">
        <div className="w-full max-w-[440px] space-y-6">
          <div className="text-center">
            <h1 className="font-heading text-2xl sm:text-[28px] font-bold tracking-tight text-ink-primary">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-2 text-sm text-ink-secondary">{subtitle}</p>
            )}
          </div>

          <div className="rounded-[18px] border border-line bg-surface p-6 sm:p-7 shadow-soft">
            {children}
          </div>

          {footer && <div className="text-center text-sm text-ink-secondary">{footer}</div>}
        </div>
      </main>
    </div>
  );
}
