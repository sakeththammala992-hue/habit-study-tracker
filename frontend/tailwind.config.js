/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: { accent: 'var(--accent, #22c55e)' },
      borderRadius: { '2xl': '1rem' },
    },
  },
  plugins: [],
};
