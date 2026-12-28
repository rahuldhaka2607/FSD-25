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
const StudyResourcesPage = lazy(() => import('@/pages/shared/StudyResourcesPage'));
const BookmarksPage = lazy(() => import('@/pages/shared/BookmarksPage'));
const TimetablePage = lazy(() => import('@/pages/shared/TimetablePage'));
const EventsPage = lazy(() => import('@/pages/shared/EventsPage'));
const AnnouncementsPage = lazy(() => import('@/pages/shared/AnnouncementsPage'));
const StudentDashboardPage = lazy(() => import('@/pages/student/StudentDashboardPage'));
const StudentAttendancePage = lazy(() => import('@/pages/student/StudentAttendancePage'));
const StudentAssignmentsPage = lazy(() => import('@/pages/student/StudentAssignmentsPage'));
const FacultyDashboardPage = lazy(() => import('@/pages/faculty/FacultyDashboardPage'));
const FacultyAttendancePage = lazy(() => import('@/pages/faculty/FacultyAttendancePage'));
const FacultyAssignmentsPage = lazy(() => import('@/pages/faculty/FacultyAssignmentsPage'));
const FacultyResourcesPage = lazy(() => import('@/pages/faculty/FacultyResourcesPage'));
const FacultyStudentsPage = lazy(() => import('@/pages/faculty/FacultyStudentsPage'));
const AdminDashboardPage = lazy(() => import('@/pages/admin/AdminDashboardPage'));
const AdminUsersPage = lazy(() => import('@/pages/admin/AdminUsersPage'));
const AdminAcademicsPage = lazy(() => import('@/pages/admin/AdminAcademicsPage'));
const AdminTimetablePage = lazy(() => import('@/pages/admin/AdminTimetablePage'));
const AdminEventsPage = lazy(() => import('@/pages/admin/AdminEventsPage'));
const AdminAnnouncementsPage = lazy(() => import('@/pages/admin/AdminAnnouncementsPage'));
const AdminReportsPage = lazy(() => import('@/pages/admin/AdminReportsPage'));
const AdminSettingsPage = lazy(() => import('@/pages/admin/AdminSettingsPage'));

function PageLoader() {
  return (
    <div className="min-h-screen bg-canvas p-6 sm:p-8">
      <DashboardSkeleton />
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
              <Route path="/resources" element={<StudyResourcesPage />} />
              <Route path="/bookmarks" element={<BookmarksPage />} />
              <Route path="/timetable" element={<TimetablePage />} />
              <Route path="/events" element={<EventsPage />} />
              <Route path="/announcements" element={<AnnouncementsPage />} />
            </Route>
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['student']} />}>
            <Route element={<WorkspaceLayout />}>
              <Route path="/dashboard" element={<StudentDashboardPage />} />
              <Route path="/attendance" element={<StudentAttendancePage />} />
              <Route path="/assignments" element={<StudentAssignmentsPage />} />
            </Route>
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['faculty']} />}>
            <Route element={<WorkspaceLayout />}>
              <Route path="/faculty" element={<FacultyDashboardPage />} />
              <Route path="/faculty/attendance" element={<FacultyAttendancePage />} />
              <Route path="/faculty/assignments" element={<FacultyAssignmentsPage />} />
              <Route path="/faculty/resources" element={<FacultyResourcesPage />} />
              <Route path="/faculty/students" element={<FacultyStudentsPage />} />
            </Route>
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route element={<WorkspaceLayout />}>
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="/admin/users" element={<AdminUsersPage />} />
              <Route path="/admin/academics" element={<AdminAcademicsPage />} />
              <Route path="/admin/timetable" element={<AdminTimetablePage />} />
              <Route path="/admin/events" element={<AdminEventsPage />} />
              <Route path="/admin/announcements" element={<AdminAnnouncementsPage />} />
              <Route path="/admin/reports" element={<AdminReportsPage />} />
              <Route path="/admin/settings" element={<AdminSettingsPage />} />
            </Route>
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}
