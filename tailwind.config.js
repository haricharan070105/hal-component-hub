/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        hal: {
          navy: '#0f172a',
          navyAlt: '#1e293b',
          muted: '#64748b',
          primary: '#2563eb',
          primaryDark: '#1d4ed8',
          surface: '#f8fafc',
          border: '#e2e8f0',
        },
        status: {
          grey: '#64748b',
          blue: '#2563eb',
          amber: '#d97706',
          green: '#16a34a',
          red: '#dc2626',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
