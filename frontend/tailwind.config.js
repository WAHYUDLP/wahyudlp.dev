/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  darkMode: 'class',
  theme: {
    container: {
      center: true,
      padding: {
        DEFAULT: '1.25rem',
        sm: '2rem',
        lg: '3rem',
        xl: '3.5rem',
      },
    },
    extend: {
      colors: {
        paper: '#FAF8F5',
        surface: '#FFFFFF',
        ink: '#141413',
        'ink-surface': '#1B1917',
        muted: '#57534E',
        'muted-dark': '#A8A29E',
        line: '#E7E2D8',
        'line-dark': '#2C2825',
        accent: {
          DEFAULT: '#C84B31',
          hover: '#AE3D26',
          dark: '#E26A4F',
        },
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      screens: {
        '2xl': '1440px',
      },
    },
  },
  plugins: [],
};
