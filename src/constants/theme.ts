/**
 * Unified Theme System
 * Standardized gradients and colors for consistent design
 */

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


