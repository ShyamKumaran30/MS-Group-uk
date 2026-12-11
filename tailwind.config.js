/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        editorial: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        canvas: {
          DEFAULT: '#FFFFFF',
          soft: '#FFF8FA',
          peach: '#FFF4ED',
        },
        blush: {
          50: '#FFF5F8',
          100: '#FFE4EE',
          200: '#FBCFE8',
          300: '#F9A8D4',
          400: '#F472B6',
          500: '#EC4899',
          600: '#DB2777',
        },
        flame: {
          50: '#FFF7ED',
          100: '#FFEDD5',
          200: '#FED7AA',
          300: '#FDBA74',
          400: '#FB923C',
          500: '#F97316',
          600: '#EA580C',
          700: '#C2410C',
        },
        plum: {
          950: '#23141C',
          900: '#351F2A',
          700: '#5C3A47',
          500: '#855E6C',
        },
      },
      backgroundImage: {
        'radial-sunset':
          'radial-gradient(circle at 20% 0%, rgba(251, 146, 60, 0.16), transparent 48%), radial-gradient(circle at 85% 10%, rgba(244, 114, 182, 0.18), transparent 45%)',
      },
    },
  },
  plugins: [],
};
