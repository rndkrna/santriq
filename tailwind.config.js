/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#435B48',
          dark: '#2E3E32',
          light: '#58765e',
          50: '#f4f6f4',
          100: '#e5ebe6',
          200: '#cedad0',
          300: '#abc1b0',
          400: '#7fa287',
          500: '#435B48',
          600: '#384d3d',
          700: '#2E3E32',
          800: '#26332a',
          900: '#202a23',
        },
        secondary: {
          DEFAULT: '#E67E22',
          hover: '#D35400',
          light: '#F39C12',
          50: '#fef7ee',
          100: '#fdeed6',
          500: '#E67E22',
          600: '#D35400',
        },
        santri: {
          bg: '#FBFBFB',
          soft: '#F1F4F9',
          border: '#E2E8F0',
          text: '#1E293B',
          muted: '#64748B',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'card': '0 4px 15px rgba(0, 0, 0, 0.04)',
        'float': '0 10px 25px rgba(0, 0, 0, 0.08)',
      }
    },
  },
  plugins: [],
}

