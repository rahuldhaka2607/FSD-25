import { forwardRef, useId } from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/utils/cn';

export const Checkbox = forwardRef(function Checkbox(
  { label, description, error, className, wrapperClassName, id, checked, ...props },
  ref
) {
  const generatedId = useId();
  const checkboxId = id || generatedId;

  return (
    <div className={cn('space-y-1', wrapperClassName)}>
      <label
        htmlFor={checkboxId}
        className="inline-flex min-h-[44px] cursor-pointer items-start gap-3 py-1.5 select-none"
      >
        <span className="relative mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center">
          <input
            ref={ref}
            id={checkboxId}
            type="checkbox"
            checked={checked}
            className={cn(
              'peer h-5 w-5 cursor-pointer appearance-none rounded-[6px] border border-line bg-surface transition-colors',
              'checked:border-brand checked:bg-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30',
              className
            )}
            {...props}
          />
          <Check
            className="pointer-events-none absolute h-3.5 w-3.5 text-brand-foreground opacity-0 transition-opacity peer-checked:opacity-100"
            strokeWidth={3}
            aria-hidden="true"
          />
        </span>

        {(label || description) && (
          <span className="flex flex-col">
            {label && <span className="text-sm font-medium text-ink-primary">{label}</span>}
            {description && <span className="text-xs text-ink-secondary">{description}</span>}
          </span>
        )}
      </label>

      {error && (
        <p role="alert" className="text-xs font-medium text-status-error">
          {error}
        </p>
      )}
    </div>
  );
});
