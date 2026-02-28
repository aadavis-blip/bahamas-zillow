import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        ocean: {
          50:  '#e6f4fa',
          100: '#b3dcf0',
          200: '#80c4e6',
          300: '#4dacdc',
          400: '#2694d2',
          500: '#0B4F6C',
          600: '#094460',
          700: '#073954',
          800: '#052e42',
          900: '#032236',
        },
        sand: {
          50:  '#fdf9f3',
          100: '#faf0e0',
          200: '#f5d9b0',
          300: '#f0c280',
          400: '#eaab50',
          500: '#E4972B',
          600: '#c97f1a',
          700: '#a86814',
          800: '#87510f',
          900: '#66390a',
        },
        turquoise: {
          50:  '#e0fafa',
          100: '#b3f2f2',
          200: '#80e9e9',
          300: '#4de0e0',
          400: '#26d6d6',
          500: '#00CED1',
          600: '#00b3b8',
          700: '#00989e',
          800: '#007d83',
          900: '#006268',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Playfair Display', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};

export default config;
