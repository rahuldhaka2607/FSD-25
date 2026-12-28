import { useEffect } from 'react';
import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/utils/cn';

export function Drawer({ open, onClose, title, side = 'left', children, className }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  const isRight = side === 'right';

  return (
    <AnimatePresence>
      {open && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#111B1D]/45"
            aria-hidden="true"
          />

          <motion.aside
            initial={{ x: isRight ? '100%' : '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: isRight ? '100%' : '-100%' }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              'relative z-10 flex h-full w-[290px] max-w-[85vw] flex-col border-line bg-surface-sidebar shadow-elevated',
              isRight ? 'ml-auto border-l' : 'mr-auto border-r',
              className
            )}
          >
            {title && (
              <div className="flex items-center justify-between border-b border-line-divider px-5 py-4">
                <span className="font-heading text-base font-semibold text-ink-primary">
                  {title}
                </span>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close panel"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-secondary hover:text-ink-primary"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
            <div className="flex-1 overflow-y-auto campus-scrollbar">{children}</div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
