import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Lock, Mail, User } from 'lucide-react';
import { AuthLayout } from './components/AuthLayout';
import { Input } from '@/components/forms/Input';
import { Select } from '@/components/forms/Select';
import { Checkbox } from '@/components/forms/Checkbox';
import { Button } from '@/components/ui/Button';
import { getHomePathForRole, useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';

const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Full name must be at least 2 characters.'),
    email: z.string().trim().email('Please enter a valid email address.'),
    role: z.enum(['student', 'faculty']),
    studentId: z.string().trim().optional(),
    designation: z.string().trim().optional(),
    password: z.string().min(8, 'Password must be at least 8 characters.'),
    confirmPassword: z.string().min(1, 'Please confirm your password.'),
    rememberMe: z.boolean().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

export default function RegisterPage() {
  const { register: registerAccount } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [serverError, setServerError] = useState('');
  const [pendingMessage, setPendingMessage] = useState('');

  const {
    register,
    watch,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      role: 'student',
      studentId: '',
      designation: '',
      password: '',
      confirmPassword: '',
      rememberMe: true,
    },
  });

  const selectedRole = watch('role');

  const onSubmit = async (values) => {
    setServerError('');
    setPendingMessage('');
    try {
      const result = await registerAccount({
        fullName: values.fullName,
        email: values.email,
        password: values.password,
        role: values.role,
        studentId: values.studentId || undefined,
        designation: values.designation || undefined,
        rememberMe: values.rememberMe,
      });

      if (result.pendingApproval) {
        setPendingMessage(result.message);
        return;
      }

      toast.success('Account created successfully');
      navigate(getHomePathForRole(result.user.role), { replace: true });
    } catch (err) {
      setServerError(err?.response?.data?.message || 'Unable to create your account right now.');
    }
  };

  if (pendingMessage) {
    return (
      <AuthLayout title="Request submitted" subtitle="Faculty account awaiting approval">
        <div className="text-center space-y-4 py-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--status-success-soft)] text-status-success">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <p className="text-sm text-ink-secondary">{pendingMessage}</p>
          <Link to="/login" className="block">
            <Button className="w-full">Return to Sign in</Button>
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join CampusPlus to manage your classes, assignments, and schedules."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-brand hover:underline">
            Sign in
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
          label="Full name"
          placeholder="e.g. Ananya Sharma"
          leftIcon={<User className="h-4 w-4" />}
          error={errors.fullName?.message}
          required
          {...register('fullName')}
        />

        <Input
          label="Academic email"
          type="email"
          autoComplete="email"
          placeholder="you@campusplus.edu"
          leftIcon={<Mail className="h-4 w-4" />}
          error={errors.email?.message}
          required
          {...register('email')}
        />

        <Select
          label="Account role"
          options={[
            { value: 'student', label: 'Student' },
            { value: 'faculty', label: 'Faculty member (requires admin approval)' },
          ]}
          error={errors.role?.message}
          {...register('role')}
        />

        {selectedRole === 'student' ? (
          <Input
            label="Student ID (optional)"
            placeholder="e.g. 2025CSE104"
            helperText="Leave blank to generate an ID automatically."
            {...register('studentId')}
          />
        ) : (
          <Input
            label="Designation (optional)"
            placeholder="e.g. Assistant Professor, CSE"
            helperText="An administrator will review and activate faculty access."
            {...register('designation')}
          />
        )}

        <Input
          label="Password"
          type="password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          leftIcon={<Lock className="h-4 w-4" />}
          error={errors.password?.message}
          required
          {...register('password')}
        />

        <Input
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          placeholder="Re-enter your password"
          leftIcon={<Lock className="h-4 w-4" />}
          error={errors.confirmPassword?.message}
          required
          {...register('confirmPassword')}
        />

        <Checkbox label="Keep me signed in on this browser" {...register('rememberMe')} />

        <Button type="submit" loading={isSubmitting} className="w-full">
          Create account
        </Button>
      </form>
    </AuthLayout>
  );
}
