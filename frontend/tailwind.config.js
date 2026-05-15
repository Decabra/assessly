
/** @type {import('tailwindcss').Config} */

module.exports = {
  content: [
    'node_modules/flowbite-react/**/*.{js,jsx,ts,tsx}',
    './node_modules/tw-elements/dist/js/**/*.js',
  ],
  theme: {
    extend: {
      fontFamily: {
        raleway: ['Raleway', 'sans-serif'],
      },
      colors: {
        danger: '#a73205'
      }
    }
  },
  plugins: [require('flowbite/plugin'), require('tw-elements/dist/plugin')],
};
