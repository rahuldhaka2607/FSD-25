import { cn } from '@/utils/cn';

export function Logo({ size = 'md', showTagline = false, className }) {
  const iconSizes = {
    sm: 'h-8 w-8',
    md: 'h-9 w-9',
    lg: 'h-11 w-11',
  };

  const titleSizes = {
    sm: 'text-base',
    md: 'text-lg',
    lg: 'text-xl',
  };

  return (
    <div className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <svg
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden="true"
        className={cn(iconSizes[size] || iconSizes.md, 'shrink-0')}
      >
        <rect width="48" height="48" rx="12" fill="var(--brand-primary)" />
        <path
          d="M24 12.5L10.5 19.5L24 26.5L37.5 19.5L24 12.5Z"
          stroke="var(--brand-foreground)"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M15.5 23.2V31.2C15.5 33.8 19.3 36 24 36C28.7 36 32.5 33.8 32.5 31.2V23.2"
          stroke="var(--brand-foreground)"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M35.5 21.5V30"
          stroke="var(--brand-foreground)"
          strokeOpacity="0.85"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        <circle cx="35.5" cy="32" r="1.8" fill="var(--brand-foreground)" />
      </svg>
      <div className="flex flex-col leading-tight">
        <span
          className={cn(
            'font-heading font-bold tracking-tight text-ink-primary',
            titleSizes[size] || titleSizes.md
          )}
        >
          Campus<span className="text-brand">Plus</span>
        </span>
        {showTagline && (
          <span className="text-[11px] font-medium text-ink-muted">
            Smart Academic Workspace
          </span>
        )}
      </div>
    </div>
  );
}
