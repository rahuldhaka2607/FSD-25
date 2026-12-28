import { ArrowDown, ArrowUp } from 'lucide-react';
import { CardSkeleton } from './LoadingSkeleton';
import { EmptyState } from './EmptyState';
import { cn } from '@/utils/cn';

export function DataTable({
  columns = [],
  data = [],
  loading = false,
  emptyTitle = 'No records found',
  emptyDescription = 'Try adjusting your filters or create a new entry.',
  sortBy = null,
  sortDir = 'asc',
  onSort = null,
  keyField = '_id',
  className,
}) {
  if (loading) {
    return <CardSkeleton rows={5} className={className} />;
  }

  if (!data || data.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} className={className} />;
  }

  return (
    <div
      className={cn(
        'overflow-hidden rounded-card border border-line bg-surface shadow-soft',
        className
      )}
    >
      <div className="overflow-x-auto campus-scrollbar">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-line bg-surface-secondary/70">
              {columns.map((col) => {
                const isSorted = sortBy && sortBy === col.key;
                return (
                  <th
                    key={col.key}
                    scope="col"
                    className={cn(
                      'px-4 py-3 text-xs font-semibold uppercase tracking-wider text-ink-secondary whitespace-nowrap',
                      col.align === 'right' && 'text-right',
                      col.headerClassName
                    )}
                  >
                    {col.sortable && onSort ? (
                      <button
                        type="button"
                        onClick={() => onSort(col.key)}
                        className="inline-flex items-center gap-1 hover:text-ink-primary"
                      >
                        <span>{col.label}</span>
                        {isSorted &&
                          (sortDir === 'asc' ? (
                            <ArrowUp className="h-3.5 w-3.5" />
                          ) : (
                            <ArrowDown className="h-3.5 w-3.5" />
                          ))}
                      </button>
                    ) : (
                      col.label
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-line-divider">
            {data.map((row, rowIndex) => (
              <tr
                key={row[keyField] || rowIndex}
                className="transition-colors hover:bg-surface-secondary/45"
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={cn(
                      'px-4 py-3.5 text-ink-primary align-middle',
                      col.align === 'right' && 'text-right',
                      col.cellClassName
                    )}
                  >
                    {col.render ? col.render(row, rowIndex) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
