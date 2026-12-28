import { cn } from '@/utils/cn';

const cardTones = {
  sage: 'bg-brand-soft/65 border-brand/15',
  blue: 'bg-accent-blue/80 border-accent/15',
  lavender: 'bg-accent-lavender/80 border-line',
  peach: 'bg-accent-peach/80 border-line',
  amber: 'bg-accent-amber/80 border-line',
  default: 'bg-surface border-line',
};

const iconTones = {
  sage: 'bg-surface/90 text-brand',
  blue: 'bg-surface/90 text-status-info',
  lavender: 'bg-surface/90 text-ink-primary',
  peach: 'bg-surface/90 text-status-warning',
  amber: 'bg-surface/90 text-status-warning',
  default: 'bg-surface-secondary text-brand',
};

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  tone = 'sage',
  trend = null,
  onClick,
  className,
}) {
  const Component = onClick ? 'button' : 'div';
  return (
    <Component
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={cn(
        'w-full text-left rounded-card border p-5 shadow-soft transition-all duration-150',
        onClick && 'hover:-translate-y-0.5 hover:shadow-elevated cursor-pointer',
        cardTones[tone] || cardTones.default,
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-secondary">
            {title}
          </p>
          <p className="mt-2 font-heading text-2xl sm:text-[28px] font-bold tracking-tight text-ink-primary">
            {value}
          </p>
        </div>
        {Icon && (
          <div
            className={cn(
              'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line/60',
              iconTones[tone] || iconTones.default
            )}
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
        )}
      </div>

      {(subtitle || trend) && (
        <div className="mt-3 flex items-center justify-between gap-2 text-xs text-ink-secondary">
          <span className="truncate">{subtitle}</span>
          {trend && <span className="shrink-0 font-semibold text-ink-primary">{trend}</span>}
        </div>
      )}
    </Component>
  );
}
