/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#eef4ff',
          100: '#dbe6ff',
          200: '#bdd1ff',
          300: '#92b1ff',
          400: '#6489ff',
          500: '#3f64ff',
          600: '#2945f5',
          700: '#2233d8',
          800: '#1f2cae',
          900: '#1f2c89',
        },
      },
      boxShadow: {
        soft: '0 10px 30px -10px rgba(31, 44, 137, 0.25)',
      },
    },
  },
  plugins: [],
}
