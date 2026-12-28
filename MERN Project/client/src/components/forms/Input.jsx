import { forwardRef, useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { cn } from '@/utils/cn';

export const Input = forwardRef(function Input(
  {
    label,
    error,
    helperText,
    type = 'text',
    leftIcon = null,
    rightSlot = null,
    className,
    wrapperClassName,
    id,
    required,
    ...props
  },
  ref
) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const errorId = `${inputId}-error`;
  const helperId = `${inputId}-helper`;
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === 'password';
  const resolvedType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div className={cn('space-y-1.5', wrapperClassName)}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-ink-primary"
        >
          {label}
          {required && <span className="ml-1 text-status-error" aria-hidden="true">*</span>}
        </label>
      )}

      <div className="relative flex items-center">
        {leftIcon && (
          <span className="pointer-events-none absolute left-3.5 text-ink-muted inline-flex">
            {leftIcon}
          </span>
        )}

        <input
          ref={ref}
          id={inputId}
          type={resolvedType}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : helperText ? helperId : undefined}
          required={required}
          className={cn(
            'w-full min-h-[44px] rounded-control border bg-surface px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-muted',
            'transition-colors duration-150 focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/20',
            'disabled:opacity-60 disabled:bg-surface-secondary',
            error ? 'border-status-error focus:border-status-error focus:ring-status-error/20' : 'border-line',
            leftIcon && 'pl-10',
            (isPassword || rightSlot) && 'pr-11',
            className
          )}
          {...props}
        />

        {isPassword ? (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute right-2 inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:text-ink-primary hover:bg-surface-secondary transition-colors"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        ) : (
          rightSlot && <div className="absolute right-2.5 inline-flex items-center">{rightSlot}</div>
        )}
      </div>

      {error ? (
        <p id={errorId} role="alert" className="text-xs font-medium text-status-error">
          {error}
        </p>
      ) : (
        helperText && (
          <p id={helperId} className="text-xs text-ink-muted">
            {helperText}
          </p>
        )
      )}
    </div>
  );
});
