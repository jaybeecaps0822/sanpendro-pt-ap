/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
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
        surface: {
          canvas: 'var(--bg-canvas)',
          card: 'var(--bg-surface)',
          elevated: 'var(--bg-elevated)',
          muted: 'var(--bg-muted)',
        },
      },
      fontFamily: {
        display: ['Fredoka', 'Hangout', 'Century Gothic', 'sans-serif'],
        body: ['"Century Gothic"', 'Futura', '"Avenir Next"', 'sans-serif'],
      },
      boxShadow: {
        card: 'var(--shadow-card)',
        pill: 'var(--shadow-pill)',
        clay: 'var(--shadow-clay)',
        'clay-sm': 'var(--shadow-clay-sm)',
      },
      borderRadius: {
        '4xl': '2rem',
      },
    },
  },
  plugins: [],
};
