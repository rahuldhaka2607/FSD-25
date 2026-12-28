import { forwardRef } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/utils/cn';

const variantStyles = {
  primary:
    'bg-brand text-brand-foreground hover:bg-brand-hover active:bg-brand-pressed shadow-sm border border-transparent',
  secondary:
    'bg-surface-secondary text-ink-primary hover:bg-brand-soft border border-line',
  outline:
    'bg-surface text-ink-primary hover:bg-surface-secondary border border-line',
  ghost:
    'bg-transparent text-ink-secondary hover:text-ink-primary hover:bg-surface-secondary border border-transparent',
  danger:
    'bg-status-error text-white hover:opacity-90 border border-transparent',
};

const sizeStyles = {
  sm: 'h-9 px-3.5 text-xs gap-1.5 rounded-[9px]',
  md: 'min-h-[44px] px-4 py-2 text-sm gap-2 rounded-control',
  lg: 'min-h-[48px] px-6 py-2.5 text-[15px] gap-2.5 rounded-control',
  icon: 'h-11 w-11 p-0 rounded-control',
};

export const Button = forwardRef(function Button(
  {
    children,
    variant = 'primary',
    size = 'md',
    loading = false,
    disabled = false,
    leftIcon = null,
    rightIcon = null,
    className,
    type = 'button',
    ...props
  },
  ref
) {
  const isDisabled = disabled || loading;

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      className={cn(
        'inline-flex items-center justify-center font-medium transition-all duration-150 select-none',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-canvas',
        'disabled:opacity-55 disabled:pointer-events-none active:scale-[0.99]',
        variantStyles[variant] || variantStyles.primary,
        sizeStyles[size] || sizeStyles.md,
        className
      )}
      {...props}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
      ) : (
        leftIcon && <span className="shrink-0 inline-flex">{leftIcon}</span>
      )}
      {children}
      {!loading && rightIcon && <span className="shrink-0 inline-flex">{rightIcon}</span>}
    </button>
  );
});
