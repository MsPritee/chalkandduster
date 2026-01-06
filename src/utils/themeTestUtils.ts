/**
 * Theme Testing Utilities
 * Helper functions for testing theme functionality
 */

import { render, RenderOptions } from '@testing-library/react';
import { ReactElement } from 'react';
import { ThemeProvider } from '../components/global/theme/ThemeProvider';
import { Theme, ThemeConfig } from '../types/theme';
import { DEFAULT_THEME_CONFIG } from '../constants/theme';

// Custom render function with theme provider
export const renderWithTheme = (
  ui: ReactElement,
  options: {
    theme?: Theme;
    customTheme?: Partial<ThemeConfig>;
    storageKey?: string;
  } = {},
  renderOptions?: RenderOptions
) => {
  const { theme = 'light', customTheme, storageKey = 'test-theme' } = options;

  const Wrapper = ({ children }: { children: React.ReactNode }) => (
    <ThemeProvider 
      defaultTheme={theme} 
      storageKey={storageKey}
    >
      {children}
    </ThemeProvider>
  );

  return render(ui, { wrapper: Wrapper, ...renderOptions });
};

// Mock theme configurations for testing
export const mockThemes = {
  light: {
    ...DEFAULT_THEME_CONFIG,
    colors: {
      ...DEFAULT_THEME_CONFIG.colors,
      light: {
        primary: '#000000',
        secondary: '#666666',
        accent: '#ff0000',
        background: '#ffffff',
        surface: '#f5f5f5',
        text: '#000000',
        textSecondary: '#666666',
        border: '#e0e0e0',
        error: '#ff0000',
        warning: '#ff9800',
        success: '#4caf50',
        info: '#2196f3'
      },
      dark: DEFAULT_THEME_CONFIG.colors.dark
    }
  },
  dark: {
    ...DEFAULT_THEME_CONFIG,
    colors: {
      ...DEFAULT_THEME_CONFIG.colors,
      light: DEFAULT_THEME_CONFIG.colors.light,
      dark: {
        primary: '#ffffff',
        secondary: '#cccccc',
        accent: '#00ff00',
        background: '#000000',
        surface: '#1a1a1a',
        text: '#ffffff',
        textSecondary: '#cccccc',
        border: '#333333',
        error: '#ff6b6b',
        warning: '#ffa726',
        success: '#66bb6a',
        info: '#42a5f5'
      }
    }
  }
};

// Helper functions for theme testing
export const expectThemeToBeApplied = (theme: Theme) => {
  const htmlElement = document.documentElement;
  expect(htmlElement).toHaveAttribute('data-theme', theme);
};

export const expectCSSVariableToBeSet = (variable: string, expectedValue: string) => {
  const htmlElement = document.documentElement;
  const computedStyle = getComputedStyle(htmlElement);
  const actualValue = computedStyle.getPropertyValue(`--${variable}`).trim();
  expect(actualValue).toBe(expectedValue);
};

export const expectThemeColorToBeApplied = (colorName: string, expectedValue: string) => {
  expectCSSVariableToBeSet(`color-${colorName}`, expectedValue);
};

export const createMockLocalStorage = () => {
  let store: Record<string, string> = {};

  return {
    getItem: jest.fn((key: string) => store[key] || null),
    setItem: jest.fn((key: string, value: string) => {
      store[key] = value;
    }),
    removeItem: jest.fn((key: string) => {
      delete store[key];
    }),
    clear: jest.fn(() => {
      store = {};
    }),
    get length() {
      return Object.keys(store).length;
    },
    key: jest.fn((index: number) => Object.keys(store)[index] || null)
  };
};

// Mock DOM utilities for testing
export const mockDOMEnvironment = () => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: jest.fn().mockImplementation(query => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: jest.fn(),
      removeListener: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      dispatchEvent: jest.fn(),
    })),
  });

  // Mock ResizeObserver
  global.ResizeObserver = jest.fn().mockImplementation(() => ({
    observe: jest.fn(),
    unobserve: jest.fn(),
    disconnect: jest.fn(),
  }));
};

// Theme transition helpers
export const waitForThemeTransition = async (timeout = 100) => {
  await new Promise(resolve => setTimeout(resolve, timeout));
};

// Test data generators
export const generateRandomThemeConfig = (): Partial<ThemeConfig> => ({
  colors: {
    light: {
      primary: '#' + Math.floor(Math.random()*16777215).toString(16),
      secondary: '#' + Math.floor(Math.random()*16777215).toString(16),
      accent: '#' + Math.floor(Math.random()*16777215).toString(16),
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
    dark: DEFAULT_THEME_CONFIG.colors.dark
  }
});

export const generateThemeVariations = () => {
  const baseColors = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6'];
  return baseColors.map((primary, index) => ({
    name: `theme-${index + 1}`,
    config: {
      colors: {
        light: {
          ...DEFAULT_THEME_CONFIG.colors.light,
          primary,
          accent: baseColors[(index + 1) % baseColors.length]
        },
        dark: DEFAULT_THEME_CONFIG.colors.dark
      }
    }
  }));
};

// Performance testing helpers
export const measureThemePerformance = (fn: () => void) => {
  const start = performance.now();
  fn();
  const end = performance.now();
  return end - start;
};

export const expectThemePerformanceToBeAcceptable = (fn: () => void, maxTime = 100) => {
  const duration = measureThemePerformance(fn);
  expect(duration).toBeLessThan(maxTime);
};

// Cleanup helpers
export const cleanupThemeTest = () => {
  // Reset DOM
  document.documentElement.removeAttribute('data-theme');
  
  // Reset CSS variables
  const style = document.documentElement.style;
  for (let i = style.length - 1; i >= 0; i--) {
    const property = style[i];
    if (property.startsWith('--color-') || property.startsWith('--spacing-')) {
      style.removeProperty(property);
    }
  }
  
  // Clear localStorage
  localStorage.clear();
};
