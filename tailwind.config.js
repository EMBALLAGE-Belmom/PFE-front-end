/** @type {import('tailwindcss').Config} */
module.exports = {
    darkMode: 'class', // or 'media' if you prefer

  content: [
    './app/**/*.{js,ts,jsx,tsx}', // Next.js app directory
    './pages/**/*.{js,ts,jsx,tsx}', // If using pages directory
    './components/**/*.{js,ts,jsx,tsx}',
    './node_modules/flowbite-react/**/*.{js,ts,jsx,tsx}', // Flowbite React components
  ],
  theme: {
    extend: {},
  },
  plugins: [
    require('flowbite/plugin'), // Flowbite plugin for Tailwind
  ],
};