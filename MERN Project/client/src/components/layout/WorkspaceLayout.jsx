import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { AppShell } from './AppShell';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';

export function WorkspaceLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [searchOpen, setSearchOpen] = useState(false);

  const handleSignOut = async () => {
    await logout();
    toast.info('Signed out', 'Your session has ended safely.');
    navigate('/login');
  };

  return (
    <AppShell
      user={user}
      unreadNotifications={0}
      recentNotifications={[]}
      onOpenSearch={() => setSearchOpen((prev) => !prev)}
      onSignOut={handleSignOut}
    >
      <Outlet context={{ searchOpen, setSearchOpen }} />
    </AppShell>
  );
}
