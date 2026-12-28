/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        heading: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        canvas: 'var(--bg-app)',
        surface: {
          DEFAULT: 'var(--bg-card)',
          secondary: 'var(--bg-secondary)',
          sidebar: 'var(--bg-sidebar)',
          elevated: 'var(--bg-elevated)',
        },
        brand: {
          DEFAULT: 'var(--brand-primary)',
          hover: 'var(--brand-hover)',
          pressed: 'var(--brand-pressed)',
          soft: 'var(--brand-soft)',
          foreground: 'var(--brand-foreground)',
        },
        accent: {
          DEFAULT: 'var(--accent-secondary)',
          blue: 'var(--soft-blue)',
          lavender: 'var(--soft-lavender)',
          peach: 'var(--soft-peach)',
          amber: 'var(--soft-amber)',
        },
        ink: {
          primary: 'var(--text-primary)',
          secondary: 'var(--text-secondary)',
          muted: 'var(--text-muted)',
        },
        line: {
          DEFAULT: 'var(--border-color)',
          divider: 'var(--divider-color)',
        },
        status: {
          success: 'var(--status-success)',
          warning: 'var(--status-warning)',
          error: 'var(--status-error)',
          info: 'var(--status-info)',
        },
      },
      borderRadius: {
        card: '16px',
        control: '10px',
      },
      boxShadow: {
        soft: '0 1px 2px rgba(24, 45, 42, 0.04), 0 4px 16px rgba(24, 45, 42, 0.04)',
        elevated: '0 8px 30px rgba(17, 27, 29, 0.08)',
      },
    },
  },
  plugins: [],
};
