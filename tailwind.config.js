/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#f0f4f8',
          100: '#d9e2ec',
          200: '#bcccdc',
          300: '#9fb3c8',
          400: '#829ab1',
          500: '#627d98',
          600: '#486581',
          700: '#334e68',
          800: '#243b53',
          900: '#0f2942',
          950: '#081a2c',
        },
        blueprint: {
          400: '#7cc4ff',
          500: '#4aa8ff',
          600: '#2b8cf0',
        },
        paper: '#fbfaf7',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['"Space Grotesk"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        '2xs': '0 1px 2px rgba(15, 41, 66, 0.03)',
        xs: '0 1px 2px rgba(15, 41, 66, 0.05)',
        card: '0 1px 2px rgba(15, 41, 66, 0.04), 0 4px 16px -6px rgba(15, 41, 66, 0.08)',
        lift: '0 2px 4px rgba(15, 41, 66, 0.05), 0 18px 40px -14px rgba(15, 41, 66, 0.22)',
        sheet: '0 1px 2px rgba(8, 26, 44, 0.08), 0 24px 48px -16px rgba(8, 26, 44, 0.45)',
        glow: '0 0 0 1px rgba(124, 196, 255, 0.25), 0 8px 30px -8px rgba(74, 168, 255, 0.45)',
      },
      opacity: {
        8: '0.08',
        12: '0.12',
      },
      spacing: {
        4.5: '1.125rem',
        15: '3.75rem',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'float-slow': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.5s ease-out both',
        'float-slow': 'float-slow 6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
