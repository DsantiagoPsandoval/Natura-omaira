/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        rose: {
          pastel: '#F6DDE5',
          accent: '#D99AAE',
          deep: '#B87289',
        },
        beige: {
          DEFAULT: '#F4EBDD',
          dark: '#E6D7C3',
        },
        cream: {
          DEFAULT: '#FFF9F2',
          warm: '#FDF4E7',
        },
        sage: {
          DEFAULT: '#A8B5A0',
          dark: '#7D8D74',
          light: '#E9EFE6',
        },
        coffee: {
          DEFAULT: '#57463F',
          light: '#7A655C',
          dark: '#3B2E29',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', '"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 10px 30px -10px rgba(87, 70, 63, 0.08)',
        'soft-lg': '0 20px 40px -15px rgba(87, 70, 63, 0.14)',
        'card': '0 4px 20px rgba(87, 70, 63, 0.06)',
      }
    },
  },
  plugins: [],
}
