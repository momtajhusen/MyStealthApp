// ═══════════════════════════════════════════════════
//  GHOST APP — Color System (Glassmorphism + MD3)
// ═══════════════════════════════════════════════════

export const Colors = {
  // ── Base ──────────────────────────────────────────
  dark: {
    background:     '#05010A',
    surface:        '#070113',
    surfaceVariant: '#0C021A',
  },
  light: {
    background:     '#FFFFFF',
    surface:        '#F8F8F8',
    surfaceVariant: '#F0F0F0',
  },

  // ── Glass Effect ──────────────────────────────────
  glass: {
    bg:           'rgba(255,255,255,0.05)',
    bgMedium:     'rgba(255,255,255,0.08)',
    bgStrong:     'rgba(255,255,255,0.12)',
    border:       'rgba(255,255,255,0.12)',
    borderStrong: 'rgba(255,255,255,0.25)',
    shadow:       'rgba(0,0,0,0.6)',
  },

  orbs: {
    purple: 'rgba(124,58,237,0.10)',
    teal:   'rgba(6,214,160,0.07)',
    warm:   'rgba(245,158,11,0.06)',
    soft:   'rgba(255,255,255,0.035)',
  },

  // ── Brand ─────────────────────────────────────────
  primary:        '#7C3AED',   // Deep violet
  primaryLight:   '#A78BFA',
  primaryDark:    '#5B21B6',
  accent:         '#06D6A0',   // Teal mint
  accentWarm:     '#F59E0B',   // Amber

  // ── Semantic ──────────────────────────────────────
  success:        '#10B981',
  danger:         '#EF4444',
  warning:        '#F59E0B',
  info:           '#3B82F6',

  // ── Text ──────────────────────────────────────────
  textPrimary:    '#FFFFFF',
  textSecondary:  'rgba(255,255,255,0.65)',
  textTertiary:   'rgba(255,255,255,0.35)',
  textDark:       '#0A0A0A',

  // ── Gradients (for LinearGradient) ────────────────
  gradients: {
    primary:  ['#7C3AED', '#5B21B6'],
    accent:   ['#06D6A0', '#059669'],
    danger:   ['#EF4444', '#B91C1C'],
    glass:    ['rgba(255,255,255,0.10)', 'rgba(255,255,255,0.03)'],
    darkBg:   ['#0A0216', '#05010A'],
    callBg:   ['#070113', '#05010A'],
  },

  // ── Calculator (deliberately plain) ───────────────
  calc: {
    bg:         '#1C1C1E',
    buttonBg:   '#2C2C2E',
    buttonOp:   '#FF9F0A',
    buttonFunc: '#3A3A3C',
    text:       '#FFFFFF',
    display:    '#000000',
  },
};

export default Colors;
