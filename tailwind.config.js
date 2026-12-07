/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Manrope', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      colors: {
        navy: {
          50: '#F0F4F8',
          100: '#D9E2EC',
          200: '#BCCCDC',
          600: '#243B53',
          700: '#1D354D',
          800: '#163047',
          900: '#102A43',
          950: '#0B1F33',
        },
        teal: {
          50: '#E6F4F1',
          100: '#CBEAE4',
          200: '#9AD6CB',
          400: '#34B3AA',
          500: '#1CA59C',
          600: '#178B83',
          700: '#127069',
          800: '#0E5853',
        },
        mint: {
          50: '#F3FAF8',
          100: '#E6F4F1',
          200: '#CBEAE4',
        },
        surface: {
          bg: '#F8FAFC',
          white: '#FFFFFF',
          text: '#1E293B',
          muted: '#64748B',
        },
      },
      boxShadow: {
        'saas-xs': '0 1px 2px 0 rgba(11, 31, 51, 0.04)',
        'saas-sm':
          '0 1px 3px 0 rgba(11, 31, 51, 0.05), 0 1px 2px -1px rgba(11, 31, 51, 0.04)',
        'saas-md':
          '0 8px 24px -4px rgba(11, 31, 51, 0.09), 0 2px 6px -1px rgba(11, 31, 51, 0.04)',
        'saas-lg':
          '0 20px 40px -12px rgba(11, 31, 51, 0.16), 0 4px 12px -2px rgba(11, 31, 51, 0.05)',
      },
      animation: {
        'fade-in': 'fadeIn 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
        'slide-up': 'slideUp 0.34s cubic-bezier(0.16, 1, 0.3, 1)',
        shimmer: 'shimmer 1.6s infinite linear',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition: '400px 0' },
        },
      },
    },
  },
  plugins: [],
};
