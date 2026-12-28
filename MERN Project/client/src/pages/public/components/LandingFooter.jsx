import { Link } from 'react-router-dom';
import { Logo } from '@/components/ui/Logo';

export function LandingFooter() {
  return (
    <footer className="border-t border-line-divider bg-surface py-10">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div>
          <Logo size="sm" showTagline />
          <p className="mt-2.5 text-xs text-ink-muted">
            FSD Training Project · B.Tech CSE, ABES Engineering College · Built by Rahul Dhaka
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-sm text-ink-secondary">
          <a href="#features" className="hover:text-ink-primary transition-colors">
            Features
          </a>
          <a href="#about" className="hover:text-ink-primary transition-colors">
            About
          </a>
          <a href="#faq" className="hover:text-ink-primary transition-colors">
            FAQ
          </a>
          <Link to="/login" className="hover:text-ink-primary transition-colors">
            Sign in
          </Link>
          <Link to="/register" className="hover:text-ink-primary transition-colors">
            Register
          </Link>
        </div>
      </div>
    </footer>
  );
}
