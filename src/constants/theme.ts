export const colors = {
  primary: {
    50: '#ecfdf5',
    100: '#d1fae5',
    200: '#a7f3d0',
    300: '#6ee7b7',
    400: '#34d399',
    500: '#10b981',
    600: '#059669',
    700: '#047857',
    800: '#065f46',
    900: '#064e3b',
  },
  gray: {
    50: '#f9fafb',
    100: '#f3f4f6',
    200: '#e5e7eb',
    300: '#d1d5db',
    400: '#9ca3af',
    500: '#6b7280',
    600: '#4b5563',
    700: '#374151',
    800: '#1f2937',
    900: '#111827',
  },
  red: {
    50: '#fef2f2',
    100: '#fee2e2',
    500: '#ef4444',
    600: '#dc2626',
  },
  yellow: {
    50: '#fffbeb',
    500: '#f59e0b',
    600: '#d97706',
  },
  green: {
    50: '#f0fdf4',
    500: '#22c55e',
    600: '#16a34a',
  },
  blue: {
    50: '#eff6ff',
    500: '#3b82f6',
    600: '#2563eb',
  },
  purple: {
    500: '#8b5cf6',
    600: '#7c3aed',
  },
  white: '#ffffff',
  black: '#000000',
  transparent: 'transparent',
};

// Flat string aliases for direct style usage (e.g. color={colors.green} instead of color={colors.green[500]})
export const themeColors = {
  red: '#ef4444',
  green: '#22c55e',
  blue: '#3b82f6',
  yellow: '#f59e0b',
  purple: '#8b5cf6',
};

type DarkColorOverrides = {
  [K in keyof typeof colors]?: K extends 'red' | 'green' | 'blue' | 'yellow' | 'purple'
    ? (typeof colors)[K] | string
    : (typeof colors)[K];
};
export const darkColors: DarkColorOverrides = {
  gray: {
    50: '#1e293b',
    100: '#1e293b',
    200: '#334155',
    300: '#475569',
    400: '#94a3b8',
    500: '#cbd5e1',
    600: '#e2e8f0',
    700: '#f1f5f9',
    800: '#f8fafc',
    900: '#ffffff',
  },
  white: '#0f172a',
  black: '#ffffff',
  primary: {
    50: '#022c22',
    100: '#064e3b',
    200: '#065f46',
    300: '#047857',
    400: '#059669',
    500: '#10b981',
    600: '#34d399',
    700: '#6ee7b7',
    800: '#a7f3d0',
    900: '#d1fae5',
  },
  red: {
    50: '#450a0a',
    100: '#7f1d1d',
    500: '#ef4444',
    600: '#f87171',
  },
  green: {
    50: '#052e16',
    500: '#22c55e',
    600: '#4ade80',
  },
  blue: {
    50: '#172554',
    500: '#60a5fa',
    600: '#93c5fd',
  },
  yellow: {
    50: '#451a03',
    500: '#fbbf24',
    600: '#fcd34d',
  },
  purple: {
    500: '#a78bfa',
    600: '#c4b5fd',
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 40,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  7: 28,
  8: 32,
  9: 36,
  10: 40,
  12: 48,
  16: 64,
};

export const borderRadius = {
  sm: 6,
  md: 10,
  lg: 12,
  xl: 16,
  '2xl': 20,
  full: 9999,
};

export const fontSize = {
  xs: 11,
  sm: 13,
  base: 14,
  md: 15,
  lg: 16,
  xl: 18,
  '2xl': 20,
  '3xl': 22,
  '4xl': 32,
};

export const statusColors: Record<string, string> = {
  registered: '#10b981',
  stolen: '#ef4444',
  lost: '#f59e0b',
  found: '#3b82f6',
  transferred: '#8b5cf6',
  active: '#10b981',
  sold: '#6b7280',
  cancelled: '#ef4444',
  open: '#3b82f6',
  investigating: '#f59e0b',
  resolved: '#10b981',
  closed: '#6b7280',
  pending: '#f59e0b',
  completed: '#10b981',
  failed: '#ef4444',
  verified: '#10b981',
};

export const shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 8,
  },
};
