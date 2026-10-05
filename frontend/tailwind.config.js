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
        // DEFAULT = graphiques/icônes, soft = fonds, strong = texte (contraste AA)
        positif: { DEFAULT: '#1F8A5B', soft: '#E6F4EE', strong: '#16684A' },
        neutre: { DEFAULT: '#B7791F', soft: '#FBF1DC', strong: '#7A4F0D' },
        negatif: { DEFAULT: '#C0392B', soft: '#FBE9E6', strong: '#9B2C20' },
      },
      fontFamily: {
        sans: ['"IBM Plex Sans"', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        DEFAULT: '6px',
        md: '6px',
        lg: '8px',
      },
      boxShadow: {
        xs: '0 1px 2px rgba(11, 31, 58, 0.06)',
        pop: '0 4px 12px rgba(11, 31, 58, 0.10)',
      },
      transitionDuration: {
        DEFAULT: '150ms',
      },
      keyframes: {
        'fade-in': {
          from: { opacity: '0', transform: 'translateY(2px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 150ms ease-out',
      },
    },
  },
  plugins: [],
};
