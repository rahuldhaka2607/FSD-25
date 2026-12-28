import { useState } from 'react';
import { cn } from '@/utils/cn';

export function Tooltip({ content, children, position = 'top', className }) {
  const [visible, setVisible] = useState(false);

  const posClasses = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 -translate-y-1/2 ml-2',
  };

  return (
    <span
      className={cn('relative inline-flex', className)}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
    >
      {children}
      {visible && content && (
        <span
          role="tooltip"
          className={cn(
            'pointer-events-none absolute z-40 whitespace-nowrap rounded-lg border border-line bg-surface-elevated px-2.5 py-1 text-xs font-medium text-ink-primary shadow-elevated',
            posClasses[position] || posClasses.top
          )}
        >
          {content}
        </span>
      )}
    </span>
  );
}
