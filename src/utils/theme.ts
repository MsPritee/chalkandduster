import { Theme, ThemeConfig, ThemeColors } from '../types/theme';
import { DEFAULT_THEME_CONFIG, CSS_VARIABLES, THEME_STORAGE_KEY, CUSTOM_THEME_STORAGE_KEY } from '../constants/theme';

/**
 * Applies theme values to CSS custom properties on the document root
 */
export const applyThemeToDOM = (theme: Theme, customConfig?: Partial<ThemeConfig>) => {
  const root = document.documentElement;
  
  // Apply theme class for Tailwind dark mode
  root.classList.toggle('dark', theme === 'dark');
  
  // Get the colors configuration
  const colors = customConfig?.colors || DEFAULT_THEME_CONFIG.colors;
  const currentColors = colors[theme];
  
  // Apply color CSS variables
  Object.entries(currentColors).forEach(([key, value]) => {
    const cssVarName = `--color-${key.replace(/([A-Z])/g, '-$1').toLowerCase()}`;
    root.style.setProperty(cssVarName, value);
  });
  
  // Apply spacing CSS variables
  const spacing = customConfig?.spacing || DEFAULT_THEME_CONFIG.spacing;
  Object.entries(spacing).forEach(([key, value]) => {
    root.style.setProperty(`--spacing-${key}`, value);
  });
  
  // Apply font family CSS variables
  const typography = customConfig?.typography || DEFAULT_THEME_CONFIG.typography;
  Object.entries(typography.fontFamily).forEach(([key, value]) => {
    root.style.setProperty(`--font-${key}`, value.join(', '));
  });
  
  // Apply border radius CSS variables
  const borderRadius = customConfig?.borderRadius || DEFAULT_THEME_CONFIG.borderRadius;
  Object.entries(borderRadius).forEach(([key, value]) => {
    root.style.setProperty(`--radius-${key}`, value);
  });
  
  // Apply shadow CSS variables
  const shadows = customConfig?.shadows || DEFAULT_THEME_CONFIG.shadows;
  Object.entries(shadows).forEach(([key, value]) => {
    root.style.setProperty(`--shadow-${key}`, value);
  });
  
  // Apply z-index CSS variables
  const zIndex = customConfig?.zIndex || DEFAULT_THEME_CONFIG.zIndex;
  Object.entries(zIndex).forEach(([key, value]) => {
    root.style.setProperty(`--z-${key}`, value);
  });
};

/**
 * Gets a nested theme value by path (e.g., 'colors.primary', 'typography.fontSize.base')
 */
export const getThemeValue = (path: string, theme: Theme, customConfig?: Partial<ThemeConfig>) => {
  const config = customConfig || DEFAULT_THEME_CONFIG;
  const keys = path.split('.');
  
  let value: any = config;
  
  // Navigate through the nested object
  for (const key of keys) {
    if (key === 'colors') {
      value = value.colors[theme];
    } else {
      value = value?.[key];
    }
    
    if (value === undefined) {
      console.warn(`Theme value not found for path: ${path}`);
      return null;
    }
  }
  
  return value;
};

/**
 * Gets a color value for the current theme
 */
export const getColor = (colorName: keyof ThemeColors, theme: Theme, customConfig?: Partial<ThemeConfig>) => {
  const colors = customConfig?.colors || DEFAULT_THEME_CONFIG.colors;
  return colors[theme][colorName];
};

/**
 * Loads saved theme from localStorage
 */
export const loadSavedTheme = (): Theme => {
  if (typeof window === 'undefined') return 'light';
  
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return (saved as Theme) || 'light';
  } catch (error) {
    console.warn('Failed to load theme from localStorage:', error);
    return 'light';
  }
};

/**
 * Loads saved custom theme from localStorage
 */
export const loadSavedCustomTheme = (): Partial<ThemeConfig> | null => {
  if (typeof window === 'undefined') return null;
  
  try {
    const saved = localStorage.getItem(CUSTOM_THEME_STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch (error) {
    console.warn('Failed to load custom theme from localStorage:', error);
    return null;
  }
};

/**
 * Saves theme to localStorage
 */
export const saveTheme = (theme: Theme) => {
  if (typeof window === 'undefined') return;
  
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch (error) {
    console.warn('Failed to save theme to localStorage:', error);
  }
};

/**
 * Saves custom theme to localStorage
 */
export const saveCustomTheme = (customTheme: Partial<ThemeConfig>) => {
  if (typeof window === 'undefined') return;
  
  try {
    localStorage.setItem(CUSTOM_THEME_STORAGE_KEY, JSON.stringify(customTheme));
  } catch (error) {
    console.warn('Failed to save custom theme to localStorage:', error);
  }
};

/**
 * Generates CSS variables string for a given theme
 */
export const generateCSSVariables = (theme: Theme, customConfig?: Partial<ThemeConfig>) => {
  const colors = customConfig?.colors || DEFAULT_THEME_CONFIG.colors;
  const currentColors = colors[theme];
  const spacing = customConfig?.spacing || DEFAULT_THEME_CONFIG.spacing;
  const typography = customConfig?.typography || DEFAULT_THEME_CONFIG.typography;
  const borderRadius = customConfig?.borderRadius || DEFAULT_THEME_CONFIG.borderRadius;
  const shadows = customConfig?.shadows || DEFAULT_THEME_CONFIG.shadows;
  const zIndex = customConfig?.zIndex || DEFAULT_THEME_CONFIG.zIndex;
  
  let css = ':root {\n';
  
  // Color variables
  Object.entries(currentColors).forEach(([key, value]) => {
    const cssVarName = `--color-${key.replace(/([A-Z])/g, '-$1').toLowerCase()}`;
    css += `  ${cssVarName}: ${value};\n`;
  });
  
  // Spacing variables
  Object.entries(spacing).forEach(([key, value]) => {
    css += `  --spacing-${key}: ${value};\n`;
  });
  
  // Font family variables
  Object.entries(typography.fontFamily).forEach(([key, value]) => {
    css += `  --font-${key}: ${value.join(', ')};\n`;
  });
  
  // Border radius variables
  Object.entries(borderRadius).forEach(([key, value]) => {
    css += `  --radius-${key}: ${value};\n`;
  });
  
  // Shadow variables
  Object.entries(shadows).forEach(([key, value]) => {
    css += `  --shadow-${key}: ${value};\n`;
  });
  
  // Z-index variables
  Object.entries(zIndex).forEach(([key, value]) => {
    css += `  --z-${key}: ${value};\n`;
  });
  
  css += '}';
  
  return css;
};

/**
 * Validates a theme configuration object
 */
export const validateThemeConfig = (config: Partial<ThemeConfig>): boolean => {
  try {
    // Basic validation - check if the structure is correct
    if (config.colors) {
      if (!config.colors.light || !config.colors.dark) {
        return false;
      }
      
      // Check if all required color properties exist
      const requiredColors: (keyof ThemeColors)[] = [
        'primary', 'secondary', 'accent', 'background', 'surface', 
        'text', 'textSecondary', 'border', 'error', 'warning', 'success', 'info'
      ];
      
      for (const color of requiredColors) {
        if (!config.colors.light[color] || !config.colors.dark[color]) {
          return false;
        }
      }
    }
    
    return true;
  } catch (error) {
    console.error('Theme validation error:', error);
    return false;
  }
};

/**
 * Merges custom theme with default theme
 */
export const mergeThemes = (custom: Partial<ThemeConfig>): ThemeConfig => {
  const merged = { ...DEFAULT_THEME_CONFIG };
  
  // Deep merge for nested objects
  if (custom.colors) {
    merged.colors = {
      light: { ...DEFAULT_THEME_CONFIG.colors.light, ...custom.colors.light },
      dark: { ...DEFAULT_THEME_CONFIG.colors.dark, ...custom.colors.dark }
    };
  }
  
  if (custom.spacing) {
    merged.spacing = { ...DEFAULT_THEME_CONFIG.spacing, ...custom.spacing };
  }
  
  if (custom.typography) {
    merged.typography = {
      fontFamily: { ...DEFAULT_THEME_CONFIG.typography.fontFamily, ...custom.typography.fontFamily },
      fontSize: { ...DEFAULT_THEME_CONFIG.typography.fontSize, ...custom.typography.fontSize },
      fontWeight: { ...DEFAULT_THEME_CONFIG.typography.fontWeight, ...custom.typography.fontWeight },
      lineHeight: { ...DEFAULT_THEME_CONFIG.typography.lineHeight, ...custom.typography.lineHeight }
    };
  }
  
  if (custom.breakpoints) {
    merged.breakpoints = { ...DEFAULT_THEME_CONFIG.breakpoints, ...custom.breakpoints };
  }
  
  if (custom.shadows) {
    merged.shadows = { ...DEFAULT_THEME_CONFIG.shadows, ...custom.shadows };
  }
  
  if (custom.borderRadius) {
    merged.borderRadius = { ...DEFAULT_THEME_CONFIG.borderRadius, ...custom.borderRadius };
  }
  
  if (custom.zIndex) {
    merged.zIndex = { ...DEFAULT_THEME_CONFIG.zIndex, ...custom.zIndex };
  }
  
  return merged;
};
