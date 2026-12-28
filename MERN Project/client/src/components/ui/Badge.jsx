import { cn } from '@/utils/cn';

const badgeVariants = {
  neutral: 'bg-surface-secondary text-ink-secondary border-line',
  primary: 'bg-brand-soft text-brand border-transparent',
  success: 'bg-[var(--status-success-soft)] text-status-success border-transparent',
  warning: 'bg-[var(--status-warning-soft)] text-status-warning border-transparent',
  error: 'bg-[var(--status-error-soft)] text-status-error border-transparent',
  info: 'bg-[var(--status-info-soft)] text-status-info border-transparent',
  lavender: 'bg-accent-lavender text-ink-primary border-transparent',
  peach: 'bg-accent-peach text-ink-primary border-transparent',
};

export function Badge({
  children,
  variant = 'neutral',
  dot = false,
  className,
  ...props
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium leading-none whitespace-nowrap',
        badgeVariants[variant] || badgeVariants.neutral,
        className
      )}
      {...props}
    >
      {dot && (
        <span className="h-1.5 w-1.5 rounded-full bg-current shrink-0" aria-hidden="true" />
      )}
      {children}
    </span>
  );
}
