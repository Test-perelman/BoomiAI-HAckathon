/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#b9e6fe',
          300: '#7cd4fd',
          400: '#36bffa',
          500: '#0ba5e9',
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c4a6e',
        },
        accent: {
          50: '#fdf4f8',
          100: '#fce8f3',
          200: '#fbd5e9',
          300: '#f8b4d9',
          400: '#f38bc0',
          500: '#ec5d9d',
          600: '#d946a6',
          700: '#bc2e8c',
          800: '#9d2472',
          900: '#831f5f',
        },
      },
    },
  },
  plugins: [],
};
