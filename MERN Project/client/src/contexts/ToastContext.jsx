import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/utils/cn';

const ToastContext = createContext(null);

const toastStyles = {
  success: {
    icon: CheckCircle2,
    border: 'border-status-success/30',
    accent: 'text-status-success',
  },
  error: {
    icon: AlertCircle,
    border: 'border-status-error/30',
    accent: 'text-status-error',
  },
  warning: {
    icon: AlertCircle,
    border: 'border-status-warning/30',
    accent: 'text-status-warning',
  },
  info: {
    icon: Info,
    border: 'border-status-info/30',
    accent: 'text-status-info',
  },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    ({ title, description = '', type = 'info', duration = 2800 }) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-1), { id, title, description, type }]);
      if (duration > 0) {
        window.setTimeout(() => dismiss(id), duration);
      }
      return id;
    },
    [dismiss]
  );

  const api = useMemo(
    () => ({
      toast,
      success: (title, description) => toast({ title, description, type: 'success' }),
      error: (title, description) => toast({ title, description, type: 'error', duration: 6000 }),
      warning: (title, description) => toast({ title, description, type: 'warning' }),
      info: (title, description) => toast({ title, description, type: 'info' }),
      dismiss,
    }),
    [toast, dismiss]
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        aria-live="polite"
        aria-label="Notifications"
        className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
      >
        <AnimatePresence initial={false}>
          {toasts.map((item) => {
            const meta = toastStyles[item.type] || toastStyles.info;
            const Icon = meta.icon;
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 14, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.98 }}
                transition={{ duration: 0.18 }}
                className={cn(
                  'pointer-events-auto flex items-start gap-3 rounded-card border bg-surface p-3.5 shadow-elevated',
                  meta.border
                )}
              >
                <Icon className={cn('mt-0.5 h-4 w-4 shrink-0', meta.accent)} aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-ink-primary">{item.title}</p>
                  {item.description && (
                    <p className="mt-0.5 text-xs text-ink-secondary">{item.description}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => dismiss(item.id)}
                  aria-label="Dismiss notification"
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-secondary hover:text-ink-primary"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
}
