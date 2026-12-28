import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Breadcrumbs({ items = [] }) {
  if (!items.length) return null;

  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-ink-muted">
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <span key={item.label} className="inline-flex items-center gap-1.5">
            {idx > 0 && <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />}
            {item.to && !isLast ? (
              <Link to={item.to} className="hover:text-ink-primary transition-colors">
                {item.label}
              </Link>
            ) : (
              <span className={isLast ? 'font-medium text-ink-secondary' : ''}>{item.label}</span>
            )}
          </span>
        );
      })}
    </nav>
  );
}
