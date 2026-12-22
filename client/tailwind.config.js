const { light, dark } = require('./src/lib/colors.json');

const variables = (colors) =>
  Object.fromEntries(Object.entries(colors).map(([name, value]) => [`--${name}`, value]));

module.exports = {
  darkMode: 'class',
  future: { hoverOnlyWhenSupported: true },
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: Object.fromEntries(Object.keys(light).map((name) => [name, `var(--${name})`])),
      borderRadius: { card: '26px' },
      fontFamily: { sans: ['-apple-system', 'BlinkMacSystemFont', 'Inter', 'sans-serif'] },
      fontSize: {
        xs: ['12px', { lineHeight: '16px' }],
        sm: ['13px', { lineHeight: '17px', letterSpacing: '-0.05px' }],
        base: ['15px', { lineHeight: '19px', letterSpacing: '-0.18px' }],
        md: ['16px', { lineHeight: '22px', letterSpacing: '-0.19px' }],
        lg: ['17px', { lineHeight: '22px', letterSpacing: '-0.2px' }],
        xl: ['20px', { lineHeight: '26px', letterSpacing: '-0.36px' }],
        '2xl': ['22px', { lineHeight: '28px', letterSpacing: '-0.4px' }],
        '3xl': ['28px', { lineHeight: '36px', letterSpacing: '-0.67px' }],
        '4xl': ['34px', { lineHeight: '41px', letterSpacing: '-0.82px' }],
        '5xl': ['44px', { lineHeight: '56px', letterSpacing: '-1.06px' }],
      },
    },
  },
  plugins: [
    ({ addBase }) =>
      addBase({
        ':root': variables(light),
        '.dark': variables(dark),
        // Native Appearance switches this block on iOS; web uses the .dark/.light classes.
        '@media (prefers-color-scheme: dark)': { ':root': variables(dark) },
        ':root.light': variables(light),
      }),
  ],
};
