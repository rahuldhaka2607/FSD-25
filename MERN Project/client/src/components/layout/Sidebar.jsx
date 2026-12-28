import { NavLink } from 'react-router-dom';
import { ChevronsLeft, ChevronsRight, LogOut } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { roleNavigation } from './navConfig';
import { cn } from '@/utils/cn';

export function Sidebar({
  role = 'student',
  collapsed = false,
  onToggleCollapse,
  unreadNotifications = 0,
  onSignOut,
  onNavigate,
  mobile = false,
}) {
  const sections = roleNavigation[role] || roleNavigation.student;
  const badgeValues = { unreadNotifications };

  return (
    <div className="flex h-full flex-col bg-surface-sidebar">
      <div
        className={cn(
          'flex h-16 items-center border-b border-line-divider px-4',
          collapsed && !mobile ? 'justify-center' : 'justify-between'
        )}
      >
        <NavLink to="/" onClick={onNavigate} className="focus:outline-none">
          {collapsed && !mobile ? (
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-brand-foreground font-heading font-bold text-sm">
              C+
            </div>
          ) : (
            <Logo size="sm" />
          )}
        </NavLink>

        {!mobile && onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden lg:inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-secondary hover:text-ink-primary transition-colors"
          >
            {collapsed ? (
              <ChevronsRight className="h-4 w-4" />
            ) : (
              <ChevronsLeft className="h-4 w-4" />
            )}
          </button>
        )}
      </div>

      <nav
        aria-label="Workspace navigation"
        className="flex-1 overflow-y-auto campus-scrollbar px-3 py-4 space-y-5"
      >
        {sections.map((section) => (
          <div key={section.group}>
            {(!collapsed || mobile) && (
              <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                {section.group}
              </p>
            )}
            <ul className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon;
                const badgeCount = item.badgeKey ? badgeValues[item.badgeKey] || 0 : 0;
                return (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.to === '/dashboard' || item.to === '/faculty' || item.to === '/admin'}
                      onClick={onNavigate}
                      title={collapsed && !mobile ? item.label : undefined}
                      className={({ isActive }) =>
                        cn(
                          'flex min-h-[42px] items-center gap-3 rounded-control px-3 py-2 text-sm font-medium transition-all duration-150',
                          isActive
                            ? 'bg-brand-soft text-brand font-semibold'
                            : 'text-ink-secondary hover:bg-surface-secondary hover:text-ink-primary',
                          collapsed && !mobile && 'justify-center px-2'
                        )
                      }
                    >
                      <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                      {(!collapsed || mobile) && (
                        <>
                          <span className="flex-1 truncate">{item.label}</span>
                          {badgeCount > 0 && (
                            <span className="inline-flex min-w-[20px] items-center justify-center rounded-md bg-brand px-1.5 py-0.5 text-[11px] font-semibold text-brand-foreground">
                              {badgeCount > 99 ? '99+' : badgeCount}
                            </span>
                          )}
                        </>
                      )}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-line-divider p-3">
        <button
          type="button"
          onClick={onSignOut}
          title={collapsed && !mobile ? 'Sign Out' : undefined}
          className={cn(
            'flex w-full min-h-[42px] items-center gap-3 rounded-control px-3 py-2 text-sm font-medium text-ink-secondary',
            'hover:bg-[var(--status-error-soft)] hover:text-status-error transition-colors',
            collapsed && !mobile && 'justify-center px-2'
          )}
        >
          <LogOut className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
          {(!collapsed || mobile) && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );
}
