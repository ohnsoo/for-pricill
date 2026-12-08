/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Hanken Grotesk"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        hand: ['"Nanum Pen Script"', '"Segoe Print"', 'cursive'],
        comic: ['Bangers', 'Impact', 'sans-serif'],
      },
      colors: {
        // Palet ungu (warna kesukaan Pricill) + emas lampu, sama dengan keluarga web for-pricill.
        paper: { DEFAULT: '#F5F0F7', deep: '#E9E0EF' },
        ink: { DEFAULT: '#21162E', soft: '#5E5470' },
        plum: { DEFAULT: '#2B1842', deep: '#1B0F2B', light: '#45295F' },
        violet: { DEFAULT: '#6A3EA8', deep: '#4D2A82', bright: '#8D62D8' },
        lilac: { DEFAULT: '#B9A2E4', deep: '#8F73C6', light: '#DDD0F4' },
        gold: { DEFAULT: '#E3BE72', soft: '#F3DFAE', deep: '#A9843C' },
        bunny: '#F2A3B6',
        wa: '#2DB36B',
      },
      boxShadow: {
        // bayangan keras ala kartu karakter Oncil
        pop: '0 5px 0 #21162E',
        'pop-sm': '0 3px 0 #21162E',
        card: '0 6px 0 #21162E, 0 24px 50px -18px rgba(10, 4, 20, 0.7)',
      },
    },
  },
  plugins: [],
}
