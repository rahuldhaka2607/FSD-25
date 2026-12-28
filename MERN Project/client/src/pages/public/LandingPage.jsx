import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/contexts/ToastContext';
import { LandingNavbar } from './components/LandingNavbar';
import { LandingHero } from './components/LandingHero';
import { LandingFeatures } from './components/LandingFeatures';
import { LandingWorkflowAndFaq } from './components/LandingWorkflowAndFaq';
import { LandingFooter } from './components/LandingFooter';

export default function LandingPage({ onDemoAuthenticate = null }) {
  const [demoLoadingRole, setDemoLoadingRole] = useState('');
  const navigate = useNavigate();
  const toast = useToast();

  const handleDemoLogin = async (role) => {
    if (!onDemoAuthenticate) {
      navigate(`/login?demo=${role}`);
      return;
    }

    try {
      setDemoLoadingRole(role);
      const user = await onDemoAuthenticate(role);
      if (user?.role === 'faculty') navigate('/faculty');
      else if (user?.role === 'admin') navigate('/admin');
      else navigate('/dashboard');
    } catch (error) {
      toast.error(
        'Unable to launch demo right now',
        error?.response?.data?.message || 'Please try signing in from the login page.'
      );
    } finally {
      setDemoLoadingRole('');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink-primary">
      <LandingNavbar />
      <main className="flex-1">
        <LandingHero onDemoLogin={handleDemoLogin} demoLoadingRole={demoLoadingRole} />
        <LandingFeatures />
        <LandingWorkflowAndFaq onDemoLogin={handleDemoLogin} demoLoadingRole={demoLoadingRole} />
      </main>
      <LandingFooter />
    </div>
  );
}
