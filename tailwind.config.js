/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#f4f1ea',
        ink: '#14110f',
        accent: '#0059b3',
        forest: '#0b2e24',
        ivory: '#faf7f0',
        gold: '#f5b544',
      },
      fontFamily: {
        sans: ['"Inter Tight"', 'sans-serif'],
        serif: ['"Instrument Serif"', 'serif'],
      },
      borderRadius: {
        card: '20px',
      },
    },
  },
  plugins: [],
};
