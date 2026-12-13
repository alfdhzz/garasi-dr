/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./assets/js/**/*.js"
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        ink: {
          950: '#0E1012',
          900: '#16191D',
          700: '#353B45',
          500: '#646C79',
          400: '#8D95A3',
        },
        surface: {
          50: '#F7F7F5',
          100: '#EFEFEC',
          200: '#E4E4DF',
        },
        crimson: {
          600: '#C81E1E',
          700: '#A51818',
          50: '#FEF2F2',
        },
        wa: {
          600: '#15803D',
          700: '#166534',
        }
      },
    },
  },
  plugins: [],
};
