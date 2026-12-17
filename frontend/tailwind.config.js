/** Palette: washi paper, sumi ink, a soft vermilion (shu), and two pastels (sakura, matcha). */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        washi: { DEFAULT: '#FBF8F4', deep: '#F3EEE7' },
        sumi: { DEFAULT: '#26221F', soft: '#5E5750', faint: '#8F877E' },
        shu: { DEFAULT: '#C9463D', hover: '#B53C34', tint: '#F8E4E1' },
        sakura: '#F7E6E4',
        matcha: '#E4EDDD',
        night: { DEFAULT: '#171514', card: '#201D1B', line: '#34302D' },
      },
      fontFamily: {
        display: ['"Shippori Mincho"', '"Noto Sans Myanmar"', 'serif'],
        sans: ['"Noto Sans JP"', '"Noto Sans Myanmar"', 'system-ui', 'sans-serif'],
      },
      borderRadius: { xl2: '1.25rem' },
    },
  },
  plugins: [],
}
