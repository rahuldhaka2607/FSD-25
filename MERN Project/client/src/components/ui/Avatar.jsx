import { cn } from '@/utils/cn';

const sizeClasses = {
  xs: 'h-7 w-7 text-[11px]',
  sm: 'h-9 w-9 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-14 w-14 text-base',
  xl: 'h-20 w-20 text-xl',
};

function getInitials(name = 'Campus User') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CU';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function Avatar({ src, name, size = 'md', className }) {
  if (src) {
    return (
      <img
        src={src}
        alt={name || 'User avatar'}
        className={cn(
          'rounded-full object-cover border border-line shrink-0 bg-surface-secondary',
          sizeClasses[size] || sizeClasses.md,
          className
        )}
      />
    );
  }

  return (
    <div
      aria-label={name || 'User avatar'}
      className={cn(
        'inline-flex items-center justify-center rounded-full bg-brand-soft text-brand font-heading font-semibold border border-line shrink-0 select-none',
        sizeClasses[size] || sizeClasses.md,
        className
      )}
    >
      {getInitials(name)}
    </div>
  );
}
