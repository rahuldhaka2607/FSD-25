import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { KeyRound, Lock, Mail } from 'lucide-react';
import { AuthLayout } from './components/AuthLayout';
import { Input } from '@/components/forms/Input';
import { Button } from '@/components/ui/Button';
import { api } from '@/services/api';
import { useToast } from '@/contexts/ToastContext';

const requestSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
});

const resetSchema = z.object({
  token: z.string().trim().min(16, 'Enter the recovery token.'),
  password: z.string().min(8, 'New password must be at least 8 characters.'),
});

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const [step, setStep] = useState('request');
  const [serverError, setServerError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [devToken, setDevToken] = useState('');

  const requestForm = useForm({
    resolver: zodResolver(requestSchema),
    defaultValues: { email: '' },
  });

  const resetForm = useForm({
    resolver: zodResolver(resetSchema),
    defaultValues: { token: '', password: '' },
  });

  const onRequestSubmit = async (values) => {
    setServerError('');
    setInfoMessage('');
    try {
      const { data } = await api.post('/auth/forgot-password', values);
      setInfoMessage(data.message);
      if (data.previewResetToken) {
        setDevToken(data.previewResetToken);
        resetForm.setValue('token', data.previewResetToken);
      }
      setStep('reset');
    } catch (err) {
      setServerError(err?.response?.data?.message || 'Unable to initiate password recovery.');
    }
  };

  const onResetSubmit = async (values) => {
    setServerError('');
    try {
      const { data } = await api.post('/auth/reset-password', values);
      toast.success('Password updated', data.message);
      navigate('/login');
    } catch (err) {
      setServerError(err?.response?.data?.message || 'Unable to reset password.');
    }
  };

  return (
    <AuthLayout
      title={step === 'request' ? 'Reset your password' : 'Enter recovery token'}
      subtitle={
        step === 'request'
          ? 'Enter your account email to generate a recovery token.'
          : 'Complete your password update using the recovery token.'
      }
      footer={
        <Link to="/login" className="font-semibold text-brand hover:underline">
          Back to Sign in
        </Link>
      }
    >
      {serverError && (
        <div
          role="alert"
          className="mb-4 rounded-control border border-status-error/30 bg-[var(--status-error-soft)] px-3.5 py-2.5 text-xs font-medium text-status-error"
        >
          {serverError}
        </div>
      )}

      {infoMessage && (
        <div className="mb-4 rounded-control border border-brand/25 bg-brand-soft/60 px-3.5 py-2.5 text-xs text-ink-primary space-y-1.5">
          <p>{infoMessage}</p>
          {devToken && (
            <p className="font-mono text-[11px] break-all text-brand">
              Local development token: {devToken}
            </p>
          )}
        </div>
      )}

      {step === 'request' ? (
        <form onSubmit={requestForm.handleSubmit(onRequestSubmit)} className="space-y-4" noValidate>
          <Input
            label="Account email"
            type="email"
            placeholder="you@campusplus.edu"
            leftIcon={<Mail className="h-4 w-4" />}
            error={requestForm.formState.errors.email?.message}
            {...requestForm.register('email')}
          />
          <Button type="submit" loading={requestForm.formState.isSubmitting} className="w-full">
            Continue
          </Button>
          <button
            type="button"
            onClick={() => setStep('reset')}
            className="w-full text-center text-xs font-medium text-ink-secondary hover:text-ink-primary"
          >
            Already have a recovery token?
          </button>
        </form>
      ) : (
        <form onSubmit={resetForm.handleSubmit(onResetSubmit)} className="space-y-4" noValidate>
          <Input
            label="Recovery token"
            placeholder="Paste your token"
            leftIcon={<KeyRound className="h-4 w-4" />}
            error={resetForm.formState.errors.token?.message}
            {...resetForm.register('token')}
          />
          <Input
            label="New password"
            type="password"
            placeholder="At least 8 characters"
            leftIcon={<Lock className="h-4 w-4" />}
            error={resetForm.formState.errors.password?.message}
            {...resetForm.register('password')}
          />
          <Button type="submit" loading={resetForm.formState.isSubmitting} className="w-full">
            Update password
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
