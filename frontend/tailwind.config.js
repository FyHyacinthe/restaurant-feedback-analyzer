/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0B1F3A',
        muted: '#5B6B7F',
        primary: {
          DEFAULT: '#2557A7',
          hover: '#1B4486',
          soft: '#E8EFFA',
        },
        surface: '#FFFFFF',
        page: '#F5F7FA',
        line: '#DCE3EC',
        positif: { DEFAULT: '#1F8A5B', soft: '#E6F4EE' },
        neutre: { DEFAULT: '#B7791F', soft: '#FBF1DC' },
        negatif: { DEFAULT: '#C0392B', soft: '#FBE9E6' },
      },
      fontFamily: {
        sans: ['"IBM Plex Sans"', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        DEFAULT: '6px',
        md: '6px',
        lg: '8px',
      },
      transitionDuration: {
        DEFAULT: '150ms',
      },
    },
  },
  plugins: [],
};
