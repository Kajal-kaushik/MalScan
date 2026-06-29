/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html','./src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        background: '#131314',
        bg: '#131314',            // alias for bg-background
        surface: '#121214',
        sidebar: '#1C1C1F',       // alias so bg-sidebar still works
        card:    '#1C1C1F',       // alias so bg-card still works
        'card-2':'#201f20',       // alias so bg-card-2 still works
        'surface-elevated': '#1C1C1F',
        border: '#262629',
        'border-hi': '#3b494b',
        primary: {
          DEFAULT: '#00F0FF',
          dim: '#00dbe9'
        },
        secondary: {
          DEFAULT: '#2E74FF',
          dim: '#004493'
        },
        teal: {
          DEFAULT: '#00CED1',
          bright: '#00dbe9',
        },
        status: {
          benign: '#00FF94',
          warning: '#FFC700',
          malware: '#FF3B3B'
        },
        // Keep red/green/yellow as aliases so old dynamic classes still resolve
        red: {
          DEFAULT: '#FF3B3B',
          bright: '#ff5a5a',
          dim: '#cc2f2f',
          muted: 'rgba(255,59,59,0.1)'
        },
        green:  { DEFAULT: '#00FF94', bright: '#33ffaa', muted: 'rgba(0,255,148,0.1)' },
        yellow: { DEFAULT: '#FFC700', bright: '#ffd433', muted: 'rgba(255,199,0,0.1)' },
        blue:   { DEFAULT: '#2E74FF', bright: '#5591ff', muted: 'rgba(46,116,255,0.1)' },
        text: {
          primary: '#e5e2e3',
          secondary: '#b9cacb',
          muted: '#849495',
          accent: '#00F0FF'
        },
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        heading: ['Montserrat', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        primary: '0 0 12px rgba(0, 240, 255, 0.2)',
        danger: '0 0 12px rgba(255, 59, 59, 0.2)',
        card: '0 4px 12px rgba(0,0,0,0.4)',
        modal: '0 8px 32px rgba(0,0,0,0.6)',
      },
    },
  },
  plugins: [require('@tailwindcss/forms')],
}

