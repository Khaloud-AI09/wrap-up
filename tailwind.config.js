/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        snow: {
          cream: '#F7F5F0',
          pure: '#FFFFFF',
        },
        slateink: '#0F172A',
        pine: {
          dark: 'rgba(15, 18, 22, 0.95)',
        },
      },
      boxShadow: {
        glass: '0 10px 30px rgba(15, 23, 42, 0.06)',
        'glass-hover': '0 16px 38px rgba(15, 23, 42, 0.09)',
      },
      backdropBlur: {
        glass: '20px',
      },
    },
  },
  plugins: [],
};
