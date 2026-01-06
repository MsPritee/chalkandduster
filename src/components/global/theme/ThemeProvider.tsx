import React, { createContext, useContext, useEffect, useState } from 'react';
import { Theme, ThemeContextType, ThemeProviderProps, ThemeConfig } from '../../../types/theme';
import { 
  applyThemeToDOM, 
  loadSavedTheme, 
  loadSavedCustomTheme, 
  saveTheme, 
  saveCustomTheme,
  mergeThemes
} from '../../../utils/theme';

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ 
  children, 
  defaultTheme = 'light',
  storageKey = 'chalkandduster-theme'
}) => {
  const [theme, setThemeState] = useState<Theme>(() => {
    return loadSavedTheme() || defaultTheme;
  });

  const [customTheme, setCustomThemeState] = useState<Partial<ThemeConfig> | undefined>(() => {
    return loadSavedCustomTheme() || undefined;
  });

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
    saveTheme(newTheme);
    applyThemeToDOM(newTheme, customTheme);
  };

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
  };

  const updateCustomTheme = (updates: Partial<ThemeConfig>) => {
    const mergedTheme = customTheme ? mergeThemes({ ...customTheme, ...updates }) : mergeThemes(updates);
    setCustomThemeState(mergedTheme);
    saveCustomTheme(mergedTheme);
    applyThemeToDOM(theme, mergedTheme);
  };

  const resetCustomTheme = () => {
    setCustomThemeState(undefined);
    localStorage.removeItem('chalkandduster-custom-theme');
    applyThemeToDOM(theme);
  };

  useEffect(() => {
    // Apply theme on mount and when theme/customTheme changes
    applyThemeToDOM(theme, customTheme);
  }, [theme, customTheme]);

  const contextValue: ThemeContextType = {
    theme,
    setTheme,
    toggleTheme,
    customTheme,
    updateCustomTheme,
  };

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
};