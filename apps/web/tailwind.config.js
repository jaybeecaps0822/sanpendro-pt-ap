/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        apex: {
          navy: '#022a4b',
          blue: '#0d4769',
          teal: '#4b95a9',
          wash: '#e9eef3',
          gold: '#f5b301',
        },
      },
      fontFamily: {
        display: ['Fredoka', 'Hangout', 'Century Gothic', 'sans-serif'],
        body: ['"Century Gothic"', 'Futura', '"Avenir Next"', 'sans-serif'],
      },
      boxShadow: {
        card: '0 18px 40px -12px rgba(2, 42, 75, 0.35)',
        pill: '0 12px 32px -10px rgba(2, 42, 75, 0.45)',
      },
      borderRadius: {
        '4xl': '2rem',
      },
    },
  },
  plugins: [],
};
