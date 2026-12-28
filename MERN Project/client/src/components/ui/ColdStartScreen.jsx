import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw, Server } from 'lucide-react';
import { Logo } from './Logo';
import { Button } from './Button';

export function ColdStartScreen({
  isError = false,
  slowStartup = false,
  onRetry = null,
}) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setElapsed((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (!slowStartup && !isError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-canvas p-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <Logo size="md" />
          <div className="h-1.5 w-36 overflow-hidden rounded-full bg-surface-secondary">
            <div className="h-full w-1/2 animate-pulse rounded-full bg-brand" />
          </div>
          <p className="text-xs text-ink-muted">Loading your workspace...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-canvas p-6 text-ink-primary">
      <div className="w-full max-w-md rounded-[18px] border border-line bg-surface p-7 sm:p-8 text-center shadow-soft space-y-5">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-soft text-brand">
          <Server className="h-6 w-6 animate-pulse" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <h1 className="font-heading text-xl font-bold text-ink-primary">
            {isError ? 'Unable to reach CampusPlus server' : 'Waking up CampusPlus API'}
          </h1>
          <p className="text-sm text-ink-secondary leading-relaxed">
            {isError
              ? 'The free-tier backend service may still be starting up or temporarily unreachable.'
              : 'Our free-tier API service sleeps during inactivity and typically responds within 15–35 seconds.'}
          </p>
        </div>

        <div className="rounded-control border border-line-divider bg-surface-secondary/60 px-4 py-3 text-xs text-ink-secondary flex items-center justify-between">
          <span>Connection status</span>
          <span className="font-semibold text-ink-primary">
            {isError ? 'Waiting for retry' : `Connecting (${elapsed}s)`}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          {onRetry && (
            <Button
              size="md"
              leftIcon={<RefreshCw className="h-4 w-4" />}
              onClick={onRetry}
            >
              Retry connection
            </Button>
          )}
          <Link to="/">
            <Button variant="outline" size="md">
              Back to home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
