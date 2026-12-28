import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CalendarDays, ChevronDown, LogOut, Menu, Settings, UserCircle2 } from 'lucide-react';
import { SearchBar } from '@/components/ui/SearchBar';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/utils/cn';

function formatCurrentDate() {
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'Asia/Kolkata',
  }).format(new Date());
}

export function Topbar({
  title = 'Overview',
  user = null,
  unreadCount = 0,
  recentNotifications = [],
  onMarkNotificationRead,
  onOpenMobileMenu,
  onOpenSearch,
  onSignOut,
}) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(event.target)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-2 border-b border-line-divider bg-surface/90 px-3 backdrop-blur-md sm:gap-3 sm:px-6 lg:px-8">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="inline-flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-control border border-line bg-surface text-ink-primary hover:bg-surface-secondary lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <h2 className="truncate font-heading text-base sm:text-lg font-semibold text-ink-primary">
          {title}
        </h2>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
        <div className="hidden md:block w-60 lg:w-72">
          <SearchBar
            readOnly
            value=""
            onClick={onOpenSearch}
            placeholder="Search campus..."
            shortcut="Ctrl+K"
            ariaLabel="Open global search"
          />
        </div>

        <button
          type="button"
          onClick={onOpenSearch}
          aria-label="Search campus"
          className="inline-flex md:hidden h-9 w-9 items-center justify-center rounded-control border border-line bg-surface text-ink-secondary hover:bg-surface-secondary"
        >
          <span className="sr-only">Search</span>
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
        </button>

        <div className="hidden xl:flex items-center gap-1.5 rounded-control border border-line bg-surface-secondary/70 px-3 py-2 text-xs font-medium text-ink-secondary">
          <CalendarDays className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
          <span>{formatCurrentDate()}</span>
        </div>

        <ThemeToggle />

        {/* Notification bell dropdown */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
            aria-expanded={notifOpen}
            className="relative inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-control border border-line bg-surface text-ink-secondary hover:bg-surface-secondary hover:text-ink-primary transition-colors"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 inline-flex min-w-[18px] h-[18px] items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold text-brand-foreground">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-card border border-line bg-surface shadow-elevated overflow-hidden">
              <div className="flex items-center justify-between border-b border-line-divider px-4 py-3">
                <span className="font-heading text-sm font-semibold text-ink-primary">
                  Notifications
                </span>
                <Link
                  to="/notifications"
                  onClick={() => setNotifOpen(false)}
                  className="text-xs font-medium text-brand hover:underline"
                >
                  View all
                </Link>
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-line-divider">
                {recentNotifications.length === 0 ? (
                  <p className="px-4 py-6 text-center text-xs text-ink-muted">
                    You&apos;re all caught up.
                  </p>
                ) : (
                  recentNotifications.slice(0, 5).map((item) => (
                    <Link
                      key={item._id}
                      to={item.link || '/notifications'}
                      onClick={() => {
                        if (!item.isRead) onMarkNotificationRead?.(item._id);
                        setNotifOpen(false);
                      }}
                      className={cn(
                        'block px-4 py-3 transition-colors hover:bg-surface-secondary/60',
                        !item.isRead && 'bg-brand-soft/30'
                      )}
                    >
                      <p className="text-xs font-semibold text-ink-primary">{item.title}</p>
                      <p className="mt-0.5 line-clamp-2 text-xs text-ink-secondary">
                        {item.message}
                      </p>
                    </Link>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile dropdown */}
        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            aria-expanded={profileOpen}
            className="inline-flex min-h-[36px] sm:min-h-[40px] items-center gap-1.5 sm:gap-2 rounded-control border border-line bg-surface p-1 sm:pl-1.5 sm:pr-2.5 hover:bg-surface-secondary transition-colors"
          >
            <Avatar src={user?.avatarUrl} name={user?.fullName || 'Campus User'} size="sm" />
            <div className="hidden sm:block text-left leading-tight">
              <p className="max-w-[120px] truncate text-xs font-semibold text-ink-primary">
                {user?.fullName || 'Campus User'}
              </p>
              <p className="text-[11px] capitalize text-ink-muted">{user?.role || 'student'}</p>
            </div>
            <ChevronDown className="hidden sm:block h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-card border border-line bg-surface p-1.5 shadow-elevated">
              <div className="px-3 py-2 border-b border-line-divider mb-1">
                <p className="truncate text-sm font-semibold text-ink-primary">
                  {user?.fullName || 'Campus User'}
                </p>
                <p className="truncate text-xs text-ink-muted">{user?.email || ''}</p>
                {user?.isDemo && (
                  <Badge variant="info" className="mt-1.5">
                    Demo Workspace
                  </Badge>
                )}
              </div>
              <Link
                to="/profile"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink-secondary hover:bg-surface-secondary hover:text-ink-primary"
              >
                <UserCircle2 className="h-4 w-4" />
                <span>Profile</span>
              </Link>
              <Link
                to="/settings"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink-secondary hover:bg-surface-secondary hover:text-ink-primary"
              >
                <Settings className="h-4 w-4" />
                <span>Settings</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  onSignOut?.();
                }}
                className="mt-1 flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-status-error hover:bg-[var(--status-error-soft)]"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
