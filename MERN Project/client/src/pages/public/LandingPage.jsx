import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/contexts/ToastContext';
import { api } from '@/services/api';
import { LandingNavbar } from './components/LandingNavbar';
import { LandingHero } from './components/LandingHero';
import { LandingFeatures } from './components/LandingFeatures';
import { LandingWorkflowAndFaq } from './components/LandingWorkflowAndFaq';
import { LandingFooter } from './components/LandingFooter';

export default function LandingPage({ onDemoAuthenticate = null }) {
  const [demoLoadingRole, setDemoLoadingRole] = useState('');
  const [apiWaking, setApiWaking] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();

  // Warm up free-tier Render API gently on landing page load so demo login feels instant.
  useEffect(() => {
    let active = true;
    api.get('/health', { timeout: 25000 }).catch(() => {
      if (active) setApiWaking(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleDemoLogin = async (role) => {
    if (!onDemoAuthenticate) {
      navigate(`/login?demo=${role}`);
      return;
    }

    const slowTimer = window.setTimeout(() => setApiWaking(true), 2200);
    try {
      setDemoLoadingRole(role);
      const user = await onDemoAuthenticate(role);
      setApiWaking(false);
      if (user?.role === 'faculty') navigate('/faculty');
      else if (user?.role === 'admin') navigate('/admin');
      else navigate('/dashboard');
    } catch (error) {
      toast.error(
        'Unable to launch demo right now',
        error?.response?.data?.message ||
          'The API server may still be waking up. Please try again in a few seconds.'
      );
    } finally {
      window.clearTimeout(slowTimer);
      setDemoLoadingRole('');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink-primary">
      <LandingNavbar />
      <main className="flex-1">
        <LandingHero
          onDemoLogin={handleDemoLogin}
          demoLoadingRole={demoLoadingRole}
          apiWaking={apiWaking}
        />
        <LandingFeatures />
        <LandingWorkflowAndFaq onDemoLogin={handleDemoLogin} demoLoadingRole={demoLoadingRole} />
      </main>
      <LandingFooter />
    </div>
  );
}
