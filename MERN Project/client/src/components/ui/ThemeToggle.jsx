import { Laptop, Moon, Sun } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { cn } from '@/utils/cn';

const modeMeta = {
  light: { label: 'Light', icon: Sun },
  dark: { label: 'Dark', icon: Moon },
  system: { label: 'System', icon: Laptop },
};

export function ThemeToggle({ variant = 'icon', className }) {
  const { theme, resolvedTheme, setTheme, cycleTheme } = useTheme();

  if (variant === 'segmented') {
    return (
      <div
        role="radiogroup"
        aria-label="Theme preference"
        className={cn(
          'inline-flex rounded-control border border-line bg-surface-secondary p-1 gap-1',
          className
        )}
      >
        {(['light', 'dark', 'system']).map((mode) => {
          const Icon = modeMeta[mode].icon;
          const active = theme === mode;
          return (
            <button
              key={mode}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setTheme(mode)}
              className={cn(
                'inline-flex min-h-[38px] items-center gap-1.5 rounded-[8px] px-3 py-1.5 text-xs font-medium transition-all',
                active
                  ? 'bg-surface text-ink-primary shadow-sm border border-line'
                  : 'text-ink-secondary hover:text-ink-primary'
              )}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{modeMeta[mode].label}</span>
            </button>
          );
        })}
      </div>
    );
  }

  const ActiveIcon = theme === 'system' ? Laptop : resolvedTheme === 'dark' ? Moon : Sun;

  return (
    <button
      type="button"
      onClick={cycleTheme}
      title={`Theme: ${modeMeta[theme].label} (click to switch)`}
      aria-label={`Theme is ${modeMeta[theme].label}. Click to switch theme mode.`}
      className={cn(
        'inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-control border border-line bg-surface text-ink-secondary',
        'hover:bg-surface-secondary hover:text-ink-primary transition-colors duration-150',
        className
      )}
    >
      <ActiveIcon className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}
