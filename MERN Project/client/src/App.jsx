import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { DashboardSkeleton } from '@/components/ui/LoadingSkeleton';
import { useAuth } from '@/contexts/AuthContext';
import { ProtectedRoute, PublicOnlyRoute } from '@/routes/ProtectedRoute';
import { WorkspaceLayout } from '@/components/layout/WorkspaceLayout';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';

const LandingPage = lazy(() => import('@/pages/public/LandingPage'));
const LoginPage = lazy(() => import('@/pages/public/LoginPage'));
const RegisterPage = lazy(() => import('@/pages/public/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('@/pages/public/ForgotPasswordPage'));
const NotFoundPage = lazy(() => import('@/pages/public/NotFoundPage'));
const ProfilePage = lazy(() => import('@/pages/shared/ProfilePage'));
const SettingsPage = lazy(() => import('@/pages/shared/SettingsPage'));
const NotificationsPage = lazy(() => import('@/pages/shared/NotificationsPage'));

function PageLoader() {
  return (
    <div className="min-h-screen bg-canvas p-6 sm:p-8">
      <DashboardSkeleton />
    </div>
  );
}

function PlaceholderWorkspace({ title }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-canvas p-6 text-ink-primary">
      <div className="rounded-card border border-line bg-surface p-8 text-center shadow-soft">
        <h1 className="font-heading text-xl font-semibold">{title}</h1>
      </div>
    </div>
  );
}

export default function App() {
  const { loginAsDemo } = useAuth();

  return (
    <ErrorBoundary>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<LandingPage onDemoAuthenticate={loginAsDemo} />} />

          <Route element={<PublicOnlyRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['student', 'faculty', 'admin']} />}>
            <Route element={<WorkspaceLayout />}>
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/notifications" element={<NotificationsPage />} />
            </Route>
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['student']} />}>
            <Route element={<WorkspaceLayout />}>
              <Route path="/dashboard" element={<PlaceholderWorkspace title="Student Dashboard" />} />
            </Route>
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['faculty']} />}>
            <Route element={<WorkspaceLayout />}>
              <Route path="/faculty" element={<PlaceholderWorkspace title="Faculty Dashboard" />} />
            </Route>
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route element={<WorkspaceLayout />}>
              <Route path="/admin" element={<PlaceholderWorkspace title="Admin Dashboard" />} />
            </Route>
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}
