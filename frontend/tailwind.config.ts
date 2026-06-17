import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        lumina: {
          background: '#141218',
          surface: {
            DEFAULT: '#141218',
            dim: '#141218',
            bright: '#3b383f',
            container: {
              DEFAULT: '#211f25',
              low: '#1d1b21',
              high: '#2b292f',
              highest: '#36343a',
              lowest: '#0f0d13',
            },
            variant: '#36343a',
            tint: '#cfbcff',
          },
          primary: {
            DEFAULT: '#e8ddff',
            container: '#cfbcff',
            fixed: '#e9ddff',
            'fixed-dim': '#cfbcff',
          },
          'on-primary': {
            DEFAULT: '#36265e',
            container: '#594983',
            fixed: '#210f48',
            'fixed-variant': '#4d3d76',
          },
          secondary: {
            DEFAULT: '#d0bcff',
            container: '#4f378a',
            fixed: '#e9ddff',
            'fixed-dim': '#d0bcff',
          },
          'on-secondary': {
            DEFAULT: '#381e72',
            container: '#c0a7ff',
          },
          tertiary: {
            DEFAULT: '#e9ddff',
            container: '#d0bcff',
          },
          'on-surface': {
            DEFAULT: '#e7e0e9',
            variant: '#cac4d0',
          },
          outline: {
            DEFAULT: '#948f9a',
            variant: '#49454f',
          },
          error: {
            DEFAULT: '#ffb4ab',
            container: '#93000a',
          },
          'on-error': {
            DEFAULT: '#690005',
            container: '#ffdad6',
          },
          inverse: {
            surface: '#e7e0e9',
            'on-surface': '#322f36',
            primary: '#655590',
          },
        },
      },
      fontFamily: {
        geist: ['Geist', 'system-ui', 'sans-serif'],
        inter: ['Inter', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'display-lg': ['48px', { lineHeight: '56px', letterSpacing: '-0.02em', fontWeight: '700' }],
        'display-lg-mobile': ['32px', { lineHeight: '40px', letterSpacing: '-0.02em', fontWeight: '700' }],
        'headline-lg': ['32px', { lineHeight: '40px', letterSpacing: '-0.02em', fontWeight: '600' }],
        'headline-md': ['24px', { lineHeight: '32px', letterSpacing: '-0.01em', fontWeight: '600' }],
        'headline-sm': ['20px', { lineHeight: '28px', fontWeight: '600' }],
        'title-lg': ['22px', { lineHeight: '28px', fontWeight: '500' }],
        'title-md': ['16px', { lineHeight: '24px', fontWeight: '500' }],
        'body-lg': ['18px', { lineHeight: '28px', fontWeight: '400' }],
        'body-md': ['16px', { lineHeight: '24px', fontWeight: '400' }],
        'body-sm': ['14px', { lineHeight: '20px', fontWeight: '400' }],
        'label-lg': ['14px', { lineHeight: '20px', fontWeight: '500' }],
        'label-md': ['12px', { lineHeight: '16px', fontWeight: '500' }],
        'label-sm': ['12px', { lineHeight: '16px', letterSpacing: '0.05em', fontWeight: '500' }],
      },
      borderRadius: {
        sm: '0.25rem',
        DEFAULT: '0.5rem',
        md: '0.75rem',
        lg: '1rem',
        xl: '1.5rem',
        '2xl': '2rem',
        full: '9999px',
      },
      spacing: {
        '4.5': '1.125rem',
        '13': '3.25rem',
        '15': '3.75rem',
        '18': '4.5rem',
        '22': '5.5rem',
        '30': '7.5rem',
        '34': '8.5rem',
        '42': '10.5rem',
        '50': '12.5rem',
        '68': '17rem',
        '76': '19rem',
        '84': '21rem',
        '88': '22rem',
        '92': '23rem',
      },
      backdropBlur: {
        glass: '12px',
        'glass-lg': '20px',
      },
      boxShadow: {
        glow: '0 0 20px rgba(207, 188, 255, 0.15)',
        'glow-sm': '0 0 10px rgba(207, 188, 255, 0.1)',
        'glow-lg': '0 0 40px rgba(207, 188, 255, 0.2)',
        'glow-intense': '0 0 60px rgba(207, 188, 255, 0.3)',
        glass: '0 8px 32px rgba(0, 0, 0, 0.3)',
        'glass-sm': '0 4px 16px rgba(0, 0, 0, 0.2)',
      },
      animation: {
        'gradient-x': 'gradient-x 6s ease infinite',
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'float': 'float 6s ease-in-out infinite',
        'slide-up': 'slide-up 0.5s ease-out',
        'slide-in-right': 'slide-in-right 0.3s ease-out',
        'fade-in': 'fade-in 0.5s ease-out',
        'spin-slow': 'spin 3s linear infinite',
      },
      keyframes: {
        'gradient-x': {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        'pulse-glow': {
          '0%, 100%': { opacity: '0.4' },
          '50%': { opacity: '1' },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'slide-up': {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        'slide-in-right': {
          '0%': { transform: 'translateX(20px)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
