import { forwardRef, useId } from 'react';
import { cn } from '@/utils/cn';

export const Textarea = forwardRef(function Textarea(
  {
    label,
    error,
    helperText,
    rows = 4,
    className,
    wrapperClassName,
    id,
    required,
    ...props
  },
  ref
) {
  const generatedId = useId();
  const textareaId = id || generatedId;
  const errorId = `${textareaId}-error`;
  const helperId = `${textareaId}-helper`;

  return (
    <div className={cn('space-y-1.5', wrapperClassName)}>
      {label && (
        <label htmlFor={textareaId} className="block text-sm font-medium text-ink-primary">
          {label}
          {required && <span className="ml-1 text-status-error" aria-hidden="true">*</span>}
        </label>
      )}

      <textarea
        ref={ref}
        id={textareaId}
        rows={rows}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : helperText ? helperId : undefined}
        required={required}
        className={cn(
          'w-full rounded-control border bg-surface px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-muted',
          'transition-colors duration-150 focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/20',
          'disabled:opacity-60 disabled:bg-surface-secondary',
          error ? 'border-status-error focus:border-status-error focus:ring-status-error/20' : 'border-line',
          className
        )}
        {...props}
      />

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
