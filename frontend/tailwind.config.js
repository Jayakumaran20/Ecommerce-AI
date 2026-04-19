/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{html,ts}"],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: { 50:'#eef2ff',100:'#e0e7ff',200:'#c7d2fe',300:'#a5b4fc',400:'#818cf8',500:'#6366f1',600:'#4f46e5',700:'#4338ca',800:'#3730a3',900:'#312e81' },
        accent:  { 50:'#ecfdf5',100:'#d1fae5',400:'#34d399',500:'#10b981',600:'#059669' },
        dark:    { 800:'#1e293b',900:'#0f172a',950:'#020617' },
      },
      fontFamily: { sans: ['Inter','ui-sans-serif','system-ui'] },
      animation: {
        'fade-in':  'fadeIn .4s ease-out',
        'slide-up': 'slideUp .5s ease-out',
        'bounce-sm':'bounceSm 1s infinite',
      },
      keyframes: {
        fadeIn:   { from:{opacity:'0'}, to:{opacity:'1'} },
        slideUp:  { from:{opacity:'0',transform:'translateY(20px)'}, to:{opacity:'1',transform:'translateY(0)'} },
        bounceSm: { '0%,100%':{transform:'translateY(0)'}, '50%':{transform:'translateY(-4px)'} },
      },
    },
  },
  plugins: [],
};
