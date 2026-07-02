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
  },
  blue: {
    50: '#eff6ff',
    500: '#3b82f6',
    600: '#2563eb',
  },
  purple: {
    500: '#8b5cf6',
  },
  white: '#ffffff',
  black: '#000000',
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
};

export const borderRadius = {
  sm: 6,
  md: 10,
  lg: 12,
  xl: 16,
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
  registered: colors.primary[500],
  stolen: colors.red[500],
  lost: colors.yellow[500],
  found: colors.blue[500],
  transferred: colors.purple[500],
  active: colors.primary[500],
  sold: colors.gray[500],
  cancelled: colors.red[500],
  open: colors.blue[500],
  investigating: colors.yellow[500],
  resolved: colors.primary[500],
  closed: colors.gray[500],
  pending: colors.yellow[500],
  completed: colors.primary[500],
  failed: colors.red[500],
};
