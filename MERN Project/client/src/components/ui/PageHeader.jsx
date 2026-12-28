import { cn } from '@/utils/cn';

export function PageHeader({ title, subtitle, actions = null, breadcrumbs = null, className }) {
  return (
    <header
      className={cn(
        'flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between pb-5 border-b border-line-divider',
        className
      )}
    >
      <div className="min-w-0">
        {breadcrumbs && <div className="mb-1.5">{breadcrumbs}</div>}
        <h1 className="font-heading text-[26px] sm:text-[30px] font-bold tracking-tight text-ink-primary">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1 text-sm sm:text-[15px] text-ink-secondary">{subtitle}</p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
    </header>
  );
}

export function SectionHeading({ title, description, action = null, className }) {
  return (
    <div className={cn('flex items-start justify-between gap-4', className)}>
      <div>
        <h2 className="font-heading text-lg sm:text-[20px] font-semibold text-ink-primary">
          {title}
        </h2>
        {description && <p className="mt-0.5 text-sm text-ink-secondary">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
