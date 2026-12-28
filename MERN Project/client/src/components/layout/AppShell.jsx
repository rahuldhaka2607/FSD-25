import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Drawer } from '@/components/ui/Drawer';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { getPageTitleFromPath } from './navConfig';
import { cn } from '@/utils/cn';

export function AppShell({
  user,
  unreadNotifications = 0,
  recentNotifications = [],
  onMarkNotificationRead,
  onOpenSearch,
  onSignOut,
  children,
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const pageTitle = getPageTitleFromPath(location.pathname);

  return (
    <div className="min-h-screen flex bg-canvas text-ink-primary">
      <aside
        className={cn(
          'hidden lg:block shrink-0 border-r border-line-divider transition-all duration-200',
          collapsed ? 'w-[76px]' : 'w-[252px]'
        )}
      >
        <div className="sticky top-0 h-screen">
          <Sidebar
            role={user?.role || 'student'}
            collapsed={collapsed}
            onToggleCollapse={() => setCollapsed((prev) => !prev)}
            unreadNotifications={unreadNotifications}
            onSignOut={onSignOut}
          />
        </div>
      </aside>

      <Drawer
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        side="left"
      >
        <Sidebar
          role={user?.role || 'student'}
          mobile
          unreadNotifications={unreadNotifications}
          onNavigate={() => setMobileMenuOpen(false)}
          onSignOut={() => {
            setMobileMenuOpen(false);
            onSignOut?.();
          }}
        />
      </Drawer>

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          title={pageTitle}
          user={user}
          unreadCount={unreadNotifications}
          recentNotifications={recentNotifications}
          onMarkNotificationRead={onMarkNotificationRead}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenSearch={onOpenSearch}
          onSignOut={onSignOut}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
