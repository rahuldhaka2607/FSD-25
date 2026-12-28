import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ColdStartScreen } from '@/components/ui/ColdStartScreen';
import { getHomePathForRole, useAuth } from '@/contexts/AuthContext';

export function ProtectedRoute({ allowedRoles = [] }) {
  const { user, loading, slowStartup, connectionError, isAuthenticated, refreshUser } = useAuth();
  const location = useLocation();

  if (loading) {
    return <ColdStartScreen slowStartup={slowStartup} onRetry={refreshUser} />;
  }

  if (connectionError && !isAuthenticated) {
    return <ColdStartScreen isError slowStartup onRetry={refreshUser} />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to={getHomePathForRole(user.role)} replace />;
  }

  return <Outlet />;
}

export function PublicOnlyRoute() {
  const { user, loading, slowStartup, isAuthenticated, refreshUser } = useAuth();

  if (loading) {
    return <ColdStartScreen slowStartup={slowStartup} onRetry={refreshUser} />;
  }

  if (isAuthenticated) {
    return <Navigate to={getHomePathForRole(user.role)} replace />;
  }

  return <Outlet />;
}
