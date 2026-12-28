import { Search, X } from 'lucide-react';
import { cn } from '@/utils/cn';

export function SearchBar({
  value,
  onChange,
  placeholder = 'Search...',
  shortcut = null,
  onClick,
  readOnly = false,
  className,
  ariaLabel = 'Search',
}) {
  return (
    <div className={cn('relative flex items-center', className)}>
      <Search
        className="pointer-events-none absolute left-3.5 h-4 w-4 text-ink-muted"
        aria-hidden="true"
      />
      <input
        type="search"
        value={value}
        readOnly={readOnly}
        onClick={onClick}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className={cn(
          'w-full min-h-[42px] rounded-control border border-line bg-surface pl-10 pr-10 text-sm text-ink-primary placeholder:text-ink-muted',
          'transition-colors focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/20',
          readOnly && 'cursor-pointer'
        )}
      />
      {value && !readOnly ? (
        <button
          type="button"
          onClick={() => onChange?.('')}
          aria-label="Clear search"
          className="absolute right-2.5 inline-flex h-7 w-7 items-center justify-center rounded-md text-ink-muted hover:bg-surface-secondary hover:text-ink-primary"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      ) : (
        shortcut && (
          <kbd className="pointer-events-none absolute right-3 hidden sm:inline-flex items-center rounded border border-line bg-surface-secondary px-1.5 py-0.5 text-[11px] font-medium text-ink-muted">
            {shortcut}
          </kbd>
        )
      )}
    </div>
  );
}
