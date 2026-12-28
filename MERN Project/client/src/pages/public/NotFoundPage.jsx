import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Logo } from '@/components/ui/Logo';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-canvas p-6 text-center text-ink-primary">
      <Logo size="md" className="mb-6" />
      <p className="text-xs font-semibold uppercase tracking-wider text-brand">404</p>
      <h1 className="mt-2 font-heading text-3xl font-bold">Page not found</h1>
      <p className="mt-2 max-w-md text-sm text-ink-secondary">
        The page you&apos;re looking for doesn&apos;t exist or may have moved.
      </p>
      <Link to="/" className="mt-6">
        <Button leftIcon={<ArrowLeft className="h-4 w-4" />}>Back to home</Button>
      </Link>
    </div>
  );
}
