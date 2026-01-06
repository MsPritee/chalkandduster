import { useTheme as useThemeContext } from '../components/global/theme/ThemeProvider';
import { ThemeColors } from '../types/theme';
import { getColor } from '../utils/theme';

/**
 * Enhanced theme hook with additional utilities
 */
export const useTheme = () => {
  const context = useThemeContext();
  
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }

  // Helper to get color values for current theme
  const getColorValue = (colorName: keyof ThemeColors) => {
    return getColor(colorName, context.theme, context.customTheme);
  };

  // Theme state helpers
  const isDark = context.theme === 'dark';
  const isLight = context.theme === 'light';

  // Apply a theme preset
  const applyPreset = (presetName: string) => {
    // This would integrate with THEME_PRESETS from constants
    // Implementation depends on how you want to handle presets
    console.log(`Applying preset: ${presetName}`);
  };

  // Get current theme configuration
  const getCurrentConfig = () => {
    return context.customTheme || null;
  };

  // Reset custom theme
  const resetCustomTheme = () => {
    if (context.updateCustomTheme) {
      // Reset by clearing custom theme (will fall back to defaults)
      localStorage.removeItem('chalkandduster-custom-theme');
      window.location.reload(); // Simple reset approach
    }
  };

  return {
    ...context,
    // Enhanced utilities
    getColor: getColorValue,
    isDark,
    isLight,
    applyPreset,
    getCurrentConfig,
    resetCustomTheme,
    
    // Convenience methods
    setLightTheme: () => context.setTheme('light'),
    setDarkTheme: () => context.setTheme('dark'),
    
    // Check if custom theme is active
    hasCustomTheme: !!context.customTheme,
  };
};
