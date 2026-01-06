/**
 * Unified Theme System
 * Standardized gradients and colors for consistent design
 */

import { ThemeConfig } from '../types/theme';

// Legacy gradient system (keep for backward compatibility)
export const Theme = {
  // Primary accent gradient (main brand color)
  accent: {
    primary: 'from-indigo-500 to-purple-500',
    primaryHover: 'from-indigo-600 to-purple-600',
    primaryText: 'from-indigo-600 to-purple-600',
  },
  
  // Secondary accent gradient (for highlights, success states)
  accentSecondary: {
    primary: 'from-blue-500 to-indigo-500',
    primaryHover: 'from-blue-600 to-indigo-600',
    primaryText: 'from-blue-600 to-indigo-600',
  },
  
  // Neutral backgrounds for content areas
  background: {
    content: 'bg-white',
    contentElevated: 'bg-gray-50',
    contentSubtle: 'bg-gray-50/50',
    surface: 'bg-white',
    surfaceElevated: 'bg-gray-50',
  },
  
  // Borders
  border: {
    default: 'border-gray-200',
    subtle: 'border-gray-100',
    accent: 'border-indigo-200',
  },
  
  // Text gradients (for headings)
  text: {
    accent: 'bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent',
    accentSecondary: 'bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent',
  },
  
  // Status colors (for badges, alerts)
  status: {
    success: 'from-emerald-500 to-teal-500',
    danger: 'from-red-500 to-red-600',
    warning: 'from-amber-500 to-orange-500',
    info: 'from-blue-500 to-indigo-500',
  },
} as const;

// New comprehensive theme configuration
export const DEFAULT_THEME_CONFIG: ThemeConfig = {
  colors: {
    light: {
      primary: '#3b82f6',
      secondary: '#6b7280',
      accent: '#8b5cf6',
      background: '#ffffff',
      surface: '#f9fafb',
      text: '#111827',
      textSecondary: '#6b7280',
      border: '#e5e7eb',
      error: '#ef4444',
      warning: '#f59e0b',
      success: '#10b981',
      info: '#06b6d4'
    },
    dark: {
      primary: '#60a5fa',
      secondary: '#9ca3af',
      accent: '#a78bfa',
      background: '#111827',
      surface: '#1f2937',
      text: '#f9fafb',
      textSecondary: '#d1d5db',
      border: '#374151',
      error: '#f87171',
      warning: '#fbbf24',
      success: '#34d399',
      info: '#22d3ee'
    }
  },
  spacing: {
    xs: '0.25rem',
    sm: '0.5rem',
    md: '1rem',
    lg: '1.5rem',
    xl: '2rem',
    '2xl': '3rem',
    '3xl': '4rem'
  },
  typography: {
    fontFamily: {
      sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      serif: ['Georgia', 'Cambria', 'Times New Roman', 'Times', 'serif'],
      mono: ['Fira Code', 'Menlo', 'Monaco', 'Consolas', 'Liberation Mono', 'Courier New', 'monospace']
    },
    fontSize: {
      xs: ['0.75rem', '1rem'],
      sm: ['0.875rem', '1.25rem'],
      base: ['1rem', '1.5rem'],
      lg: ['1.125rem', '1.75rem'],
      xl: ['1.25rem', '1.75rem'],
      '2xl': ['1.5rem', '2rem'],
      '3xl': ['1.875rem', '2.25rem'],
      '4xl': ['2.25rem', '2.5rem']
    },
    fontWeight: {
      light: '300',
      normal: '400',
      medium: '500',
      semibold: '600',
      bold: '700'
    },
    lineHeight: {
      tight: '1.25',
      normal: '1.5',
      relaxed: '1.75'
    }
  },
  breakpoints: {
    xs: '475px',
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1536px'
  },
  shadows: {
    sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
    md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
    lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
    xl: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)'
  },
  borderRadius: {
    none: '0',
    sm: '0.125rem',
    md: '0.375rem',
    lg: '0.5rem',
    full: '9999px'
  },
  zIndex: {
    dropdown: '1000',
    sticky: '1020',
    fixed: '1030',
    modal: '1040',
    tooltip: '1050'
  }
};

export const THEME_STORAGE_KEY = 'chalkandduster-theme';
export const CUSTOM_THEME_STORAGE_KEY = 'chalkandduster-custom-theme';

export const CSS_VARIABLES = {
  colors: [
    'primary',
    'secondary', 
    'accent',
    'background',
    'surface',
    'text',
    'text-secondary',
    'border',
    'error',
    'warning',
    'success',
    'info'
  ],
  spacing: [
    'xs',
    'sm',
    'md',
    'lg',
    'xl',
    '2xl',
    '3xl'
  ],
  fontFamily: [
    'sans',
    'serif',
    'mono'
  ],
  borderRadius: [
    'none',
    'sm',
    'md',
    'lg',
    'full'
  ],
  shadows: [
    'sm',
    'md',
    'lg',
    'xl'
  ]
} as const;

export const THEME_PRESETS = {
  blue: {
    primary: '#3b82f6',
    secondary: '#6b7280',
    accent: '#8b5cf6'
  },
  green: {
    primary: '#10b981',
    secondary: '#6b7280',
    accent: '#f59e0b'
  },
  purple: {
    primary: '#8b5cf6',
    secondary: '#6b7280',
    accent: '#ec4899'
  },
  red: {
    primary: '#ef4444',
    secondary: '#6b7280',
    accent: '#f59e0b'
  },
  orange: {
    primary: '#f97316',
    secondary: '#6b7280',
    accent: '#06b6d4'
  }
} as const;

// Utility function to get gradient classes
export const getGradient = (type: 'accent' | 'accentSecondary' | 'success' | 'danger' | 'warning' | 'info') => {
  switch (type) {
    case 'accent':
      return Theme.accent.primary;
    case 'accentSecondary':
      return Theme.accentSecondary.primary;
    case 'success':
      return Theme.status.success;
    case 'danger':
      return Theme.status.danger;
    case 'warning':
      return Theme.status.warning;
    case 'info':
      return Theme.status.info;
    default:
      return Theme.accent.primary;
  }
};

// Utility function to get background classes
export const getBackground = (type: 'content' | 'contentElevated' | 'contentSubtle' | 'surface' | 'surfaceElevated') => {
  return Theme.background[type];
};


