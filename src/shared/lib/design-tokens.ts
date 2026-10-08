/**
 * Uninav values assigned to shadcn tokens in src/app/index.css (`:root`).
 * The stylesheet is the source of truth.
 */
export const designTokens = {
  colors: {
    background: '#eff1f5',
    foreground: '#1a1d24',
    card: '#ffffff',
    border: '#e4e7ec',
    primary: '#2d3e5e',
    primaryForeground: '#ffffff',
    brand: '#5ce07a',
    muted: '#f4f5f7',
    mutedForeground: '#8b95a5',
    success: '#22a06b',
    successMuted: '#e6f4ed',
    destructive: '#e05252',
    destructiveMuted: '#fdecec',
    warning: '#d97706',
    warningMuted: '#fef3e2',
  },
  radius: {
    sm: '6px',
    md: '8px',
    lg: '12px',
    xl: '16px',
  },
  shadow: {
    card: '0 4px 24px rgba(16, 24, 40, 0.06)',
    cardLg: '0 8px 32px rgba(16, 24, 40, 0.08)',
  },
  font: {
    sans: 'Inter, system-ui, sans-serif',
  },
} as const
