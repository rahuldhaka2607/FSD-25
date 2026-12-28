import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Lock, Mail } from 'lucide-react';
import { AuthLayout } from './components/AuthLayout';
import { Input } from '@/components/forms/Input';
import { Checkbox } from '@/components/forms/Checkbox';
import { Button } from '@/components/ui/Button';
import { api } from '@/services/api';
import { getHomePathForRole, useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
  rememberMe: z.boolean().optional(),
});

export default function LoginPage() {
  const { login, loginAsDemo } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const toast = useToast();
  const [serverError, setServerError] = useState('');
  const [demoLoadingRole, setDemoLoadingRole] = useState('');
  const [slowStartup, setSlowStartup] = useState(false);

  useEffect(() => {
    api.get('/health', { timeout: 25000 }).catch(() => {});
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: true,
    },
  });

  const redirectTarget = location.state?.from;

  const handleDemo = async (role) => {
    setServerError('');
    setDemoLoadingRole(role);
    const slowTimer = window.setTimeout(() => setSlowStartup(true), 2200);
    try {
      const user = await loginAsDemo(role);
      toast.success(`Signed in as ${user.fullName}`);
      navigate(getHomePathForRole(user.role), { replace: true });
    } catch (err) {
      setServerError(err?.response?.data?.message || 'Unable to launch demo session.');
    } finally {
      window.clearTimeout(slowTimer);
      setSlowStartup(false);
      setDemoLoadingRole('');
    }
  };

  useEffect(() => {
    const requestedDemo = searchParams.get('demo');
    if (['student', 'faculty', 'admin'].includes(requestedDemo)) {
      handleDemo(requestedDemo);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSubmit = async (values) => {
    setServerError('');
    try {
      const user = await login(values);
      toast.success(`Welcome back, ${user.fullName.split(' ')[0]}`);
      navigate(redirectTarget || getHomePathForRole(user.role), { replace: true });
    } catch (err) {
      setServerError(err?.response?.data?.message || 'Unable to sign in. Please check your credentials.');
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to continue to your CampusPlus workspace."
      footer={
        <>
          New to CampusPlus?{' '}
          <Link to="/register" className="font-semibold text-brand hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {serverError && (
          <div
            role="alert"
            className="rounded-control border border-status-error/30 bg-[var(--status-error-soft)] px-3.5 py-2.5 text-xs font-medium text-status-error"
          >
            {serverError}
          </div>
        )}

        <Input
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="you@campusplus.edu"
          leftIcon={<Mail className="h-4 w-4" />}
          error={errors.email?.message}
          {...register('email')}
        />

        <Input
          label="Password"
          type="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          leftIcon={<Lock className="h-4 w-4" />}
          error={errors.password?.message}
          {...register('password')}
        />

        <div className="flex items-center justify-between gap-2">
          <Checkbox label="Remember session" {...register('rememberMe')} />
          <Link
            to="/forgot-password"
            className="text-xs font-medium text-brand hover:underline shrink-0"
          >
            Forgot password?
          </Link>
        </div>

        <Button type="submit" loading={isSubmitting} className="w-full">
          Sign in
        </Button>

        {slowStartup && (
          <p className="text-center text-xs font-medium text-brand">
            Waking up the free-tier API service — please wait a few seconds...
          </p>
        )}
      </form>

      <div className="mt-6 border-t border-line-divider pt-5">
        <p className="text-center text-xs font-medium text-ink-muted">
          Or explore with a seeded demonstration account
        </p>
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
          <Button
            variant="secondary"
            size="sm"
            loading={demoLoadingRole === 'student'}
            onClick={() => handleDemo('student')}
          >
            Student Demo
          </Button>
          <Button
            variant="secondary"
            size="sm"
            loading={demoLoadingRole === 'faculty'}
            onClick={() => handleDemo('faculty')}
          >
            Faculty Demo
          </Button>
          <Button
            variant="secondary"
            size="sm"
            loading={demoLoadingRole === 'admin'}
            onClick={() => handleDemo('admin')}
          >
            Admin Demo
          </Button>
        </div>
      </div>
    </AuthLayout>
  );
}
