import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'silk-cream': '#F1EEE8',
        'ivory-card': '#FAF8F3',
        'bright-cream': '#E4EEEB',
        'body-mist': '#E4EEEB',
        'card-copy': '#D8E6E1',
        'sub-cream': '#D8E6E1',
        'mist-sub': '#D8E6E1',
        'sage-meta': '#B8CFC8',
        'emerald-jade': '#0E4F4A',
        'emerald-mid': '#083530',
        'emerald-bay': '#062521',
        'emerald-dark': '#041D1A',
        'emerald-muted': '#2A544E',
        'coral': '#FF6F5E',
        'coral-soft': '#FF9587',
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'sans-serif'],
        serif: ['"Newsreader"', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      fontSize: {
        'poster-brand': ['16px', { lineHeight: '1', letterSpacing: '0.02em', fontWeight: '700' }],
        'poster-nav': ['14px', { lineHeight: '1', letterSpacing: '0em', fontWeight: '500' }],
        'editorial-eyebrow': ['11px', { lineHeight: '1.2', letterSpacing: '0.14em', fontWeight: '500' }],
        'editorial-body': ['13px', { lineHeight: '1.5', letterSpacing: '0em', fontWeight: '400' }],
        'poster-bio': ['15px', { lineHeight: '1.45', letterSpacing: '0em', fontWeight: '400' }],
        'poster-stat-label': ['12px', { lineHeight: '1.3', letterSpacing: '0.01em', fontWeight: '400' }],

        'mono-about-bar': ['12px', { lineHeight: '1.2', letterSpacing: '0.12em', fontWeight: '500' }],
        'mono-micro': ['11px', { lineHeight: '1.2', letterSpacing: '0.14em', fontWeight: '500' }],
        'disc-title': ['22px', { lineHeight: '1.2', letterSpacing: '-0.01em', fontWeight: '700' }],
        'disc-copy': ['14px', { lineHeight: '1.5', letterSpacing: '0em', fontWeight: '400' }],

        'header-note': ['16px', { lineHeight: '1.3', letterSpacing: '0em', fontWeight: '600' }],
        'role-title': ['34px', { lineHeight: '1.02', letterSpacing: '-0.02em', fontWeight: '800' }],
        'proj-sub': ['16px', { lineHeight: '1.35', letterSpacing: '0em', fontWeight: '600' }],
        'card-body': ['14px', { lineHeight: '1.55', letterSpacing: '0em', fontWeight: '400' }],
        'stat-num': ['32px', { lineHeight: '1', letterSpacing: '-0.03em', fontWeight: '800' }],
        'stat-lbl': ['13px', { lineHeight: '1.3', letterSpacing: '-0.01em', fontWeight: '700' }],
        'stat-sub': ['11px', { lineHeight: '1.3', letterSpacing: '0.02em', fontWeight: '400' }],
        'mono-bar': ['11px', { lineHeight: '1.2', letterSpacing: '0.12em', fontWeight: '500' }],

        'sec-note': ['16px', { lineHeight: '1.3', letterSpacing: '0em', fontWeight: '600' }],
        'dock-copy': ['14px', { lineHeight: '1.55', letterSpacing: '0em', fontWeight: '400' }],
        'mono-card': ['11px', { lineHeight: '1.2', letterSpacing: '0.12em', fontWeight: '500' }],

        'spotlight-title': ['34px', { lineHeight: '1.0', letterSpacing: '-0.03em', fontWeight: '800' }],
        'ribbon-title': ['26px', { lineHeight: '1.1', letterSpacing: '-0.02em', fontWeight: '800' }],
        'mono-wide': ['11px', { lineHeight: '1.2', letterSpacing: '0.16em', fontWeight: '500' }],
        'mono-xs': ['11px', { lineHeight: '1.2', letterSpacing: '0.12em', fontWeight: '500' }],
        'detail-title': ['24px', { lineHeight: '1.12', letterSpacing: '-0.02em', fontWeight: '800' }],

        'hero-cta': ['clamp(30px, 3.2vw, 44px)', { lineHeight: '1.04', letterSpacing: '-0.025em', fontWeight: '800' }],
        'card-name': ['24px', { lineHeight: '1.08', letterSpacing: '-0.02em', fontWeight: '800' }],
      },
    },
  },
  plugins: [],
};

export default config;
