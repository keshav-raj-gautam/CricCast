/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Barlow', 'sans-serif'],
        display: ['Barlow Condensed', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        brand: {
          gold: '#F5A623',
          blue: '#0A2F6B',
          cyan: '#00D4FF',
          red: '#E8192C',
          green: '#00C853',
        }
      }
    },
  },
  plugins: [],
}
