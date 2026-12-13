/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./assets/js/**/*.js"
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Barlow"', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Barlow Semi Condensed"', '"Barlow"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
