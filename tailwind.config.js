const c = (v) => `hsl(var(--${v}) / <alpha-value>)`
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: { extend: {
    colors: { bg: c('bg'), card: c('card'), fg: c('fg'), muted: c('muted'), primary: c('primary'), accent: c('accent'), line: c('line'), danger: c('danger') },
    fontFamily: { sans: ['"Inter Variable"', 'system-ui', 'sans-serif'], serif: ['"Fraunces Variable"', 'Georgia', 'serif'] },
  } },
}
