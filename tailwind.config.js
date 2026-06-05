/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['ui-monospace', 'SF Mono', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      colors: {
        // Violet brand ramp (the Netter accent)
        violet: {
          50: '#F4F2FE',
          100: '#EAE7FC',
          200: '#D6CFF8',
          300: '#B9AEF2',
          400: '#9384EC',
          500: '#6D5EE6',
          600: '#5C4BD6',
          700: '#5341C9',
          800: '#42339F',
          900: '#372C82',
          950: '#221A52',
        },
        // Violet-tinted neutral ramp
        ink: {
          50: '#FAFAFC',
          100: '#F4F4F8',
          200: '#E7E6EE',
          300: '#CDCBD8',
          400: '#AEABB6',
          500: '#8A8792',
          600: '#54515E',
          700: '#3A3844',
          800: '#26242F',
          900: '#17151F',
          950: '#0E0D14',
        },
      },
      boxShadow: {
        'subtle': '0 1px 2px 0 rgba(23, 21, 31, 0.04)',
        'card': '0 1px 2px 0 rgba(23, 21, 31, 0.03), 0 0 0 1px rgba(23, 21, 31, 0.02)',
        'card-hover': '0 6px 20px -8px rgba(23, 21, 31, 0.10)',
        'elev': '0 8px 24px -8px rgba(23, 21, 31, 0.10), 0 2px 8px -2px rgba(23, 21, 31, 0.05)',
        'pop': '0 12px 32px -8px rgba(23, 21, 31, 0.16)',
        'composer': '0 8px 28px -12px rgba(23, 21, 31, 0.12), 0 2px 4px rgba(23, 21, 31, 0.04)',
        'slideover': '-16px 0 40px -12px rgba(23, 21, 31, 0.14)',
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-out',
        'slide-up': 'slideUp 0.45s cubic-bezier(0.16, 1, 0.3, 1)',
        'scale-in': 'scaleIn 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideUp: { '0%': { opacity: '0', transform: 'translateY(8px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        scaleIn: { '0%': { opacity: '0', transform: 'scale(0.97)' }, '100%': { opacity: '1', transform: 'scale(1)' } },
      },
      letterSpacing: {
        'tightest': '-0.028em',
      },
    },
  },
  plugins: [],
}
