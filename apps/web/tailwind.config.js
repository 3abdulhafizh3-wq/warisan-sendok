/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
        handwriting: ['"Caveat"', 'cursive'],
      },
      colors: {
        maroon: {
          50: '#fdf2f2',
          100: '#fde8e8',
          200: '#fbd5d5',
          300: '#f8b4b4',
          400: '#f05252',
          500: '#c81e1e',
          600: '#9b1c1c',
          700: '#771d1d',
          800: '#641717',
          900: '#4a1111',
          950: '#320b0b',
        },
        cream: {
          50: '#fefdfb',
          100: '#faf6ee',
          200: '#f5edd9',
          300: '#efe2c1',
          400: '#e5d1a1',
        },
      },
    },
  },
  plugins: [],
};
