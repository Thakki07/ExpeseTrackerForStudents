/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
        display: ['Manrope', 'sans-serif']
      },
      colors: {
        ink: '#17211d',
        muted: '#77827c',
        canvas: '#f7f8f6',
        forest: '#1f6049',
        mint: '#e5f2eb',
        line: '#e8ece8'
      },
      boxShadow: {
        soft: '0 12px 40px rgba(27, 49, 38, 0.06)',
        card: '0 4px 20px rgba(27, 49, 38, 0.045)'
      }
    }
  },
  plugins: []
};
