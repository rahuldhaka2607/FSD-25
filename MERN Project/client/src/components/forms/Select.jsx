import { forwardRef, useId } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/utils/cn';

export const Select = forwardRef(function Select(
  {
    label,
    error,
    helperText,
    options = [],
    placeholder,
    children,
    className,
    wrapperClassName,
    id,
    required,
    ...props
  },
  ref
) {
  const generatedId = useId();
  const selectId = id || generatedId;
  const errorId = `${selectId}-error`;
  const helperId = `${selectId}-helper`;

  return (
    <div className={cn('space-y-1.5', wrapperClassName)}>
      {label && (
        <label htmlFor={selectId} className="block text-sm font-medium text-ink-primary">
          {label}
          {required && <span className="ml-1 text-status-error" aria-hidden="true">*</span>}
        </label>
      )}

      <div className="relative">
        <select
          ref={ref}
          id={selectId}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : helperText ? helperId : undefined}
          required={required}
          className={cn(
            'w-full min-h-[44px] appearance-none rounded-control border bg-surface pl-3.5 pr-10 py-2.5 text-sm text-ink-primary',
            'transition-colors duration-150 focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/20',
            'disabled:opacity-60 disabled:bg-surface-secondary',
            error ? 'border-status-error focus:border-status-error focus:ring-status-error/20' : 'border-line',
            className
          )}
          {...props}
        >
          {placeholder && (
            <option value="">{placeholder}</option>
          )}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value} disabled={opt.disabled}>
              {opt.label}
            </option>
          ))}
          {children}
        </select>

        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted"
          aria-hidden="true"
        />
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
