/** @type {import('tailwindcss').Config} */

// Every colour resolves to a token in src/app/tokens.css. The color-mix form keeps
// Tailwind's opacity modifiers (bg-accent/10) working on a CSS variable.
const token = (name) => `color-mix(in oklab, var(${name}) calc(<alpha-value> * 100%), transparent)`

module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        paper: { DEFAULT: token('--color-paper'), 2: token('--color-paper-2'), 3: token('--color-paper-3') },
        ink: { DEFAULT: token('--color-ink'), 2: token('--color-ink-2'), 3: token('--color-muted'), 4: token('--color-pencil') },
        line: { DEFAULT: token('--color-rule'), 2: token('--color-rule-strong') },
        card: { DEFAULT: token('--color-card'), edge: token('--color-card-edge') },
        // The old terracotta accent now names the slate signal.
        terracotta: { DEFAULT: token('--color-accent'), 2: token('--color-accent-deep'), 3: token('--color-accent-wash') },
        sage: { DEFAULT: token('--color-moss'), 2: token('--color-moss'), 3: token('--color-moss-wash') },
        ochre: { DEFAULT: token('--color-clay'), 2: token('--color-clay'), 3: token('--color-clay-wash') },
        'ink-blue': token('--color-accent'),

        background: token('--color-paper'),
        foreground: token('--color-ink'),
        muted: token('--color-paper-3'),
        surface: { 1: token('--color-paper'), 2: token('--color-paper-2'), 3: token('--color-paper-3') },
        hairline: { DEFAULT: token('--color-rule'), strong: token('--color-rule-strong'), accent: token('--color-accent') },
        accent: { DEFAULT: token('--color-accent'), soft: token('--color-accent-wash'), glow: token('--color-accent-wash'), ring: token('--color-focus') },
        warm: { DEFAULT: token('--color-clay'), soft: token('--color-clay-wash'), glow: token('--color-clay-wash'), ring: token('--color-clay') },
        signal: { DEFAULT: token('--color-moss') },
        // Older components use text-zinc-*; they resolve to ink and rule tones.
        zinc: {
          50: token('--color-paper'),
          100: token('--color-paper-2'),
          200: token('--color-ink'),
          300: token('--color-ink'),
          400: token('--color-ink-2'),
          500: token('--color-muted'),
          600: token('--color-pencil'),
          700: token('--color-pencil'),
          800: token('--color-rule-strong'),
          900: token('--color-rule'),
        },
        // `text-white` and `bg-white` were hardcoded when the site was dark; on paper they read as ink.
        white: token('--color-ink'),
        black: token('--color-ink'),
      },
      fontFamily: {
        display: ['var(--font-display)'],
        mono: ['var(--font-code)'],
        sans: ['var(--font-body)'],
      },
      fontSize: {
        'display-xl': ['var(--text-display)', { lineHeight: '1.02', letterSpacing: 'var(--tracking-display)' }],
        'display-lg': ['var(--text-display-s)', { lineHeight: '1.05', letterSpacing: 'var(--tracking-display)' }],
        'display-md': ['var(--text-section)', { lineHeight: '1.08', letterSpacing: 'var(--tracking-display)' }],
        'display-sm': ['var(--text-2xl)', { lineHeight: '1.12', letterSpacing: 'var(--tracking-display)' }],
        eyebrow: ['var(--text-sm)', { lineHeight: '1.4', letterSpacing: '0' }],
      },
      letterSpacing: {
        eyebrow: '0',
      },
      maxWidth: {
        editorial: 'var(--container)',
        prose: '820px',
      },
      boxShadow: {
        panel: 'var(--shadow-card)',
        'panel-accent': 'var(--shadow-card)',
      },
    },
  },
  plugins: [require('@tailwindcss/typography')],
}
