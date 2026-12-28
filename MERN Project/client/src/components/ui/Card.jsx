import { cn } from '@/utils/cn';

const toneClasses = {
  default: 'bg-surface border-line',
  sage: 'bg-brand-soft/60 border-line',
  blue: 'bg-accent-blue/75 border-line',
  lavender: 'bg-accent-lavender/75 border-line',
  peach: 'bg-accent-peach/75 border-line',
  amber: 'bg-accent-amber/75 border-line',
};

export function Card({ children, tone = 'default', className, ...props }) {
  return (
    <section
      className={cn(
        'rounded-card border shadow-soft transition-colors duration-200',
        toneClasses[tone] || toneClasses.default,
        className
      )}
      {...props}
    >
      {children}
    </section>
  );
}

export function CardHeader({ children, className, ...props }) {
  return (
    <div className={cn('px-5 pt-5 sm:px-6 sm:pt-6', className)} {...props}>
      {children}
    </div>
  );
}

export function CardTitle({ children, className, ...props }) {
  return (
    <h3
      className={cn('font-heading text-base sm:text-lg font-semibold text-ink-primary', className)}
      {...props}
    >
      {children}
    </h3>
  );
}

export function CardDescription({ children, className, ...props }) {
  return (
    <p className={cn('mt-1 text-sm text-ink-secondary', className)} {...props}>
      {children}
    </p>
  );
}

export function CardContent({ children, className, ...props }) {
  return (
    <div className={cn('p-5 sm:p-6', className)} {...props}>
      {children}
    </div>
  );
}
