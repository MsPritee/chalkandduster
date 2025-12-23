/**
 * Design Tokens - TypeScript constants for design system
 * These match the CSS variables in design-tokens.css
 */

export const Typography = {
  fontSize: {
    xs: '0.75rem',    // 12px
    sm: '0.875rem',   // 14px
    base: '1rem',     // 16px
    lg: '1.125rem',   // 18px
    xl: '1.25rem',    // 20px
    '2xl': '1.5rem',  // 24px
    '3xl': '1.875rem', // 30px
    '4xl': '2.25rem',  // 36px
  },
  fontWeight: {
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },
  lineHeight: {
    tight: 1.25,
    normal: 1.5,
    relaxed: 1.75,
  },
} as const;

export const Spacing = {
  1: '0.25rem',   // 4px
  2: '0.5rem',    // 8px
  3: '0.75rem',   // 12px
  4: '1rem',      // 16px
  5: '1.25rem',   // 20px
  6: '1.5rem',    // 24px
  8: '2rem',      // 32px
  10: '2.5rem',   // 40px
  12: '3rem',     // 48px
  16: '4rem',     // 64px
  20: '5rem',     // 80px
  24: '6rem',     // 96px
} as const;

export const Radius = {
  sm: '0.375rem',   // 6px
  md: '0.5rem',     // 8px
  lg: '0.75rem',    // 12px
  xl: '1rem',       // 16px
  '2xl': '1.25rem', // 20px
  full: '9999px',
} as const;

export const Shadows = {
  sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
  md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
  lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
  xl: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
  '2xl': '0 25px 50px -12px rgb(0 0 0 / 0.25)',
} as const;

export const CardPadding = {
  sm: 'p-4',
  md: 'p-4 sm:p-5 lg:p-6',
  lg: 'p-6 sm:p-8',
  xl: 'p-8 sm:p-10',
} as const;

export const ButtonPadding = {
  sm: { x: 'px-3', y: 'py-2' },
  md: { x: 'px-4 sm:px-6', y: 'py-2 sm:py-3' },
  lg: { x: 'px-6 sm:px-8', y: 'py-3 sm:py-4' },
} as const;

export const ThemeColors = {
  student: {
    primary: 'rgb(99 102 241)',
    secondary: 'rgb(139 92 246)',
    gradient: 'from-indigo-500 to-purple-500',
  },
  teacher: {
    primary: 'rgb(99 102 241)',
    secondary: 'rgb(139 92 246)',
    gradient: 'from-indigo-500 to-purple-500',
  },
  admin: {
    primary: 'rgb(99 102 241)',
    secondary: 'rgb(139 92 246)',
    gradient: 'from-indigo-500 to-purple-500',
  },
} as const;

