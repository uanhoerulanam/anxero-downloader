/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          bg: 'var(--c-bg)',
          panel: 'var(--c-panel)',
          panel2: 'var(--c-panel2)',
          line: 'var(--c-line)',
          text: 'var(--c-text)',
          muted: 'var(--c-muted)',
          blue: 'var(--c-blue)',
          cyan: 'var(--c-cyan)',
          violet: 'var(--c-violet)',
          green: 'var(--c-green)',
        },
      },
      fontFamily: {
        title: ['"Sora"', 'system-ui', 'sans-serif'],
        body: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 22px 60px rgba(0, 0, 0, 0.45)',
        glow: '0 0 0 1px rgba(55, 213, 245, 0.25), 0 18px 60px rgba(40, 124, 255, 0.25)',
      },
      animation: {
        float: 'float 8s ease-in-out infinite',
        'pulse-soft': 'pulse-soft 2.4s ease-in-out infinite',
        shimmer: 'shimmer 1.8s linear infinite',
        'fade-up': 'fade-up 0.5s ease-out both',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-14px)' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '0.55' },
          '50%': { opacity: '1' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};
