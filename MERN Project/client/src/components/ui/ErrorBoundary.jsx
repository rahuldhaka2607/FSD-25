import { Component } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from './Button';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-canvas p-6 text-ink-primary">
          <div className="max-w-md w-full rounded-card border border-line bg-surface p-8 text-center shadow-soft">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--status-error-soft)] text-status-error">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="mt-4 font-heading text-xl font-semibold">
              Something went wrong
            </h1>
            <p className="mt-2 text-sm text-ink-secondary">
              We hit an unexpected display error. Reloading usually resolves it.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Button
                leftIcon={<RefreshCw className="h-4 w-4" />}
                onClick={() => window.location.reload()}
              >
                Reload page
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
