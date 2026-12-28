import { useId, useRef, useState } from 'react';
import { FileText, Upload, X } from 'lucide-react';
import { cn } from '@/utils/cn';

function formatBytes(bytes) {
  if (!bytes) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / 1024 ** index).toFixed(index === 0 ? 0 : 1)} ${units[index]}`;
}

export function FileUploader({
  label = 'Upload file',
  accept = '.pdf,.doc,.docx,.ppt,.pptx,.png,.jpg,.jpeg,.zip',
  maxSizeMb = 10,
  file = null,
  onFileSelect,
  progress = null,
  error: externalError = '',
  helperText,
  className,
}) {
  const inputId = useId();
  const inputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);
  const [localError, setLocalError] = useState('');

  const validateAndSelect = (selected) => {
    if (!selected) return;
    setLocalError('');

    const maxBytes = maxSizeMb * 1024 * 1024;
    if (selected.size > maxBytes) {
      setLocalError(`File exceeds ${maxSizeMb} MB limit.`);
      return;
    }

    if (accept) {
      const allowed = accept.split(',').map((item) => item.trim().toLowerCase());
      const ext = `.${selected.name.split('.').pop()?.toLowerCase()}`;
      const mimeMatches = allowed.some((rule) =>
        rule.endsWith('/*') ? selected.type.startsWith(rule.replace('/*', '/')) : rule === selected.type
      );
      if (!allowed.includes(ext) && !mimeMatches) {
        setLocalError(`Unsupported file type. Allowed: ${accept}`);
        return;
      }
    }

    onFileSelect?.(selected);
  };

  const error = externalError || localError;

  return (
    <div className={cn('space-y-2', className)}>
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-ink-primary">
          {label}
        </label>
      )}

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          validateAndSelect(e.dataTransfer.files?.[0]);
        }}
        className={cn(
          'rounded-card border border-dashed p-5 text-center transition-colors duration-150',
          dragActive
            ? 'border-brand bg-brand-soft/45'
            : 'border-line bg-surface-secondary/50 hover:border-brand/60',
          error && 'border-status-error'
        )}
      >
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={accept}
          className="sr-only"
          onChange={(e) => validateAndSelect(e.target.files?.[0])}
        />

        {!file ? (
          <div className="flex flex-col items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
              <Upload className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="text-sm font-semibold text-brand hover:underline"
              >
                Choose a file
              </button>{' '}
              <span className="text-sm text-ink-secondary">or drag and drop here</span>
            </div>
            <p className="text-xs text-ink-muted">
              {helperText || `Maximum size ${maxSizeMb} MB`}
            </p>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-3 text-left">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                <FileText className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-ink-primary">{file.name}</p>
                <p className="text-xs text-ink-muted">{formatBytes(file.size)}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                if (inputRef.current) inputRef.current.value = '';
                onFileSelect?.(null);
              }}
              aria-label="Remove selected file"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-ink-muted hover:bg-surface hover:text-ink-primary"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {typeof progress === 'number' && progress > 0 && progress <= 100 && (
          <div className="mt-3">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface">
              <div
                className="h-full bg-brand transition-all duration-150"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="mt-1 text-right text-[11px] text-ink-muted">{progress}% uploaded</p>
          </div>
        )}
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-status-error">
          {error}
        </p>
      )}
    </div>
  );
}
