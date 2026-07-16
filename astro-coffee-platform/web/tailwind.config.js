/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        mystic: {
          950: '#03010f',
          900: '#0b0630',
          800: '#170f4a',
          700: '#241765',
          600: '#3a1f8f',
        },
        gold: {
          DEFAULT: '#FFD700',
          100: '#ffffff',
          200: '#ffe9a8',
          300: '#FFD700',
          400: '#e6c200',
          500: '#cfa100',
          600: '#b8862a',
        },
      },
    },
  },
  plugins: [],
};
