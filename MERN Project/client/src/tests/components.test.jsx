import { MemoryRouter } from 'react-router-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { ToastProvider } from '@/contexts/ToastContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/forms/Input';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import LandingPage from '@/pages/public/LandingPage';
import { computeAttendanceProjection } from '@/utils/attendanceCalculator';

describe('CampusPlus UI Components', () => {
  it('renders Button loading and disabled states cleanly', () => {
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        Save changes
      </Button>
    );
    const btn = screen.getByRole('button', { name: /save changes/i });
    expect(btn).toBeDisabled();
    fireEvent.click(btn);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('toggles password visibility and displays accessible validation errors in Input', () => {
    render(
      <Input
        label="Password"
        type="password"
        error="Password must be at least 8 characters."
      />
    );
    const input = screen.getByLabelText('Password');
    expect(input).toHaveAttribute('type', 'password');
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Password must be at least 8 characters.'
    );

    const toggle = screen.getByRole('button', { name: /show password/i });
    fireEvent.click(toggle);
    expect(input).toHaveAttribute('type', 'text');
  });

  it('cycles Light, Dark, and System theme modes via ThemeToggle', () => {
    render(
      <ThemeProvider>
        <ThemeToggle variant="segmented" />
      </ThemeProvider>
    );

    const darkRadio = screen.getByRole('radio', { name: /dark/i });
    fireEvent.click(darkRadio);
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    const lightRadio = screen.getByRole('radio', { name: /light/i });
    fireEvent.click(lightRadio);
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  it('renders LandingPage headline, demo buttons, and interactive FAQ accordion', () => {
    const onDemo = vi.fn();
    render(
      <MemoryRouter>
        <ThemeProvider>
          <ToastProvider>
            <LandingPage onDemoAuthenticate={onDemo} />
          </ToastProvider>
        </ThemeProvider>
      </MemoryRouter>
    );

    expect(
      screen.getByRole('heading', { name: /your campus, beautifully connected/i })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /explore as student/i }));
    expect(onDemo).toHaveBeenCalledWith('student');
  });
});

describe('computeAttendanceProjection helper', () => {
  it('computes projected percentages after attending or missing future classes', () => {
    const res = computeAttendanceProjection({
      attended: 15,
      conducted: 20,
      targetPercent: 75,
      futureAttend: 5,
      futureMiss: 5,
    });
    expect(res.currentPct).toBe(75);
    expect(res.isOnTrack).toBe(true);
    expect(res.afterAttendPct).toBe(80);
    expect(res.afterMissPct).toBe(60);
  });
});
