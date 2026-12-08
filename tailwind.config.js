export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: { extend: {
    keyframes: { shine: { to: { backgroundPosition: '-200% center' } }, float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-8px)' } } },
    animation: { shine: 'shine 4s linear infinite', float: 'float 5s ease-in-out infinite' }
  } },
  plugins: []
};
