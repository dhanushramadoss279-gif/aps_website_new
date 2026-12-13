/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        sky: { DEFAULT: '#38A9F5', light: '#EAF7FF', soft: '#D7EEFF', 600: '#1E8FDC', 700: '#1677BD' },
        navy: { DEFAULT: '#082F5B', footer: '#063B70', 800: '#0B3E78', 700: '#0F4C8F' },
        ink: { DEFAULT: '#163B63', muted: '#58738D' },
        line: '#D5E9F8',
      },
      fontFamily: {
        sans: ['Inter', '"Noto Sans Tamil"', 'system-ui', 'sans-serif'],
        display: ['Poppins', '"Noto Sans Tamil"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 6px 24px -8px rgba(8, 47, 91, 0.18)',
        lift: '0 18px 40px -16px rgba(8, 47, 91, 0.35)',
        soft: '0 2px 10px -2px rgba(8, 47, 91, 0.10)',
      },
      borderRadius: { xl2: '1.25rem' },
      maxWidth: { site: '1240px' },
    },
  },
  plugins: [],
};
