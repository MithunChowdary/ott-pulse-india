/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        paper: {
          50: '#FAF7F0',
          100: '#F2ECE1',
          200: '#E5DEC9',
          300: '#D4CBB1',
        },
        ink: {
          950: '#11100E',
          900: '#1B1916',
          700: '#3D3A34',
          500: '#6B665D',
          400: '#8E887E',
        },
        obsidian: {
          950: '#0E0D0C',
          900: '#171513',
          850: '#1F1C19',
          800: '#2A2622',
        },
        saffron: {
          400: '#F46A4A',
          500: '#E84A27',
          600: '#C93818',
        },
        peacock: {
          400: '#14B8A6',
          500: '#0D9488',
          600: '#0F766E',
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        display: ['"Fraunces"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      animation: {
        'fade-in': 'fadeIn 0.28s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        }
      }
    },
  },
  plugins: [],
}
