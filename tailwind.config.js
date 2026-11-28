/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        royal: {
          50: '#EEF3FF',
          100: '#DCE7FF',
          200: '#B8CEFF',
          300: '#8AADFF',
          400: '#5B86FF',
          500: '#3463F5',
          600: '#0A3FBF',
          700: '#0B35A0',
          800: '#0B2A8F',
          900: '#0A2168',
          950: '#061543',
        },
        ink: {
          DEFAULT: '#0B1530',
          50: '#F4F6FB',
          100: '#E8ECF5',
          200: '#C9D2E6',
          300: '#9FAECE',
          400: '#6E80A8',
          500: '#4A5B82',
          600: '#344363',
          700: '#25324C',
          800: '#182238',
          900: '#0F1728',
          950: '#0B1530',
        },
        mist: '#F6F8FC',
        aqua: '#22C7F2',
        sun: '#FF9500',
        flame: '#E5260F',
        accent: 'rgb(var(--accent-rgb) / <alpha-value>)',
        'accent-2': 'rgb(var(--accent-2-rgb) / <alpha-value>)',
      },
      fontFamily: {
        display: ['"Outfit Variable"', 'Outfit', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['"Inter Variable"', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(11,21,48,0.04), 0 12px 32px -12px rgba(11,21,48,0.12)',
        lifted: '0 2px 4px rgba(11,21,48,0.04), 0 28px 60px -24px rgba(10,63,191,0.28)',
        glow: '0 0 0 1px rgba(34,199,242,0.15), 0 18px 48px -16px rgba(34,199,242,0.35)',
        card: '0 1px 0 rgba(255,255,255,0.6) inset, 0 18px 40px -24px rgba(11,21,48,0.25)',
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        'pulse-ring': {
          '0%': { transform: 'scale(0.9)', opacity: '0.6' },
          '70%': { transform: 'scale(1.6)', opacity: '0' },
          '100%': { transform: 'scale(1.6)', opacity: '0' },
        },
      },
      animation: {
        marquee: 'marquee 38s linear infinite',
        float: 'float 7s ease-in-out infinite',
        'float-slow': 'float 10s ease-in-out infinite',
        'pulse-ring': 'pulse-ring 2.4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
    },
  },
  plugins: [],
}
