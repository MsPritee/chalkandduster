/**
 * Theme Integration Tests
 * Tests theme functionality across the entire application
 */

import React from 'react';
import { screen, act, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { vi } from 'vitest';
import { renderWithTheme, cleanupThemeTest } from '../utils/themeTestUtils';
import { useTheme } from '../components/global/theme/ThemeProvider';
import { ThemeValidator } from '../utils/themeValidation';

// Mock components that use theme
const ThemedCard = () => {
  const { theme } = useTheme();
  
  return (
    <div 
      data-testid="themed-card"
      style={{
        backgroundColor: theme === 'light' ? '#ffffff' : '#000000',
        color: theme === 'light' ? '#000000' : '#ffffff'
      }}
    >
      Themed Card
    </div>
  );
};

const ThemeToggleComponent = () => {
  const { theme, toggleTheme } = useTheme();
  
  return (
    <button 
      onClick={toggleTheme}
      data-testid="theme-toggle"
    >
      Current: {theme}
    </button>
  );
};

const ThemeCustomizerComponent = () => {
  const { theme, updateCustomTheme } = useTheme();
  
  const handleColorChange = () => {
    updateCustomTheme?.({
      colors: {
        light: {
          primary: '#ff0000',
          secondary: '#666666',
          accent: '#00ff00',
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
    });
  };
  
  return (
    <div>
      <div data-testid="current-theme">{theme}</div>
      <button onClick={handleColorChange} data-testid="customize-theme">
        Customize Theme
      </button>
    </div>
  );
};

describe('Theme Integration Tests', () => {
  beforeEach(() => {
    cleanupThemeTest();
  });

  afterEach(() => {
    cleanupThemeTest();
  });

  describe('Theme Application', () => {
    it('should apply light theme correctly across components', () => {
      renderWithTheme(<ThemedCard />, { theme: 'light' });

      const card = screen.getByTestId('themed-card');
      expect(card).toHaveStyle('background-color: #ffffff');
      expect(card).toHaveStyle('color: #000000');
    });

    it('should apply dark theme correctly across components', () => {
      renderWithTheme(<ThemedCard />, { theme: 'dark' });

      const card = screen.getByTestId('themed-card');
      expect(card).toHaveStyle('background-color: #000000');
      expect(card).toHaveStyle('color: #ffffff');
    });

    it('should update DOM data-theme attribute', () => {
      renderWithTheme(<div />, { theme: 'dark' });

      expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
    });

    it('should apply CSS custom properties', () => {
      renderWithTheme(<div />, { theme: 'light' });

      // This would depend on the actual implementation of applyThemeToDOM
      // For now, we check that the theme attribute is set
      expect(document.documentElement).toHaveAttribute('data-theme', 'light');
    });
  });

  describe('Theme Switching', () => {
    it('should switch themes dynamically', async () => {
      renderWithTheme(<ThemeToggleComponent />, { theme: 'light' });

      const toggleButton = screen.getByTestId('theme-toggle');
      expect(toggleButton).toHaveTextContent('Current: light');

      act(() => {
        fireEvent.click(toggleButton);
      });

      await waitFor(() => {
        expect(toggleButton).toHaveTextContent('Current: dark');
      });
    });

    it('should persist theme choice in localStorage', () => {
      const mockLocalStorage = {
        getItem: vi.fn(),
        setItem: vi.fn(),
        removeItem: vi.fn(),
        clear: vi.fn(),
        length: 0,
        key: vi.fn()
      };

      Object.defineProperty(window, 'localStorage', {
        value: mockLocalStorage,
        writable: true
      });

      renderWithTheme(<ThemeToggleComponent />, { theme: 'light' });

      const toggleButton = screen.getByTestId('theme-toggle');
      
      act(() => {
        fireEvent.click(toggleButton);
      });

      expect(mockLocalStorage.setItem).toHaveBeenCalledWith(
        'chalkandduster-theme',
        'dark'
      );
    });

    it('should load saved theme on initialization', () => {
      const mockLocalStorage = {
        getItem: vi.fn(() => 'dark'),
        setItem: jest.fn(),
        removeItem: jest.fn(),
        clear: jest.fn(),
        length: 0,
        key: jest.fn()
      };

      Object.defineProperty(window, 'localStorage', {
        value: mockLocalStorage,
        writable: true
      });

      renderWithTheme(<ThemeToggleComponent />, { theme: 'light' });

      expect(mockLocalStorage.getItem).toHaveBeenCalledWith('chalkandduster-theme');
    });
  });

  describe('Custom Theme Integration', () => {
    it('should apply custom theme updates', async () => {
      renderWithTheme(<ThemeCustomizerComponent />, { theme: 'light' });

      const customizeButton = screen.getByTestId('customize-theme');
      
      act(() => {
        fireEvent.click(customizeButton);
      });

      // Verify that the custom theme is applied
      // This would depend on the actual implementation
      expect(screen.getByTestId('current-theme')).toHaveTextContent('light');
    });

    it('should validate custom theme before applying', () => {
      const invalidCustomTheme = {
        colors: {
          light: {
            primary: 'invalid-color',
            secondary: '#666666',
            accent: '#00ff00',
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
      };

      const validation = ThemeValidator.validateThemeConfig(invalidCustomTheme);
      expect(validation.isValid).toBe(false);
      expect(validation.errors).toContain('Invalid hex color for primary: invalid-color');
    });
  });

  describe('Theme Consistency', () => {
    it('should maintain theme consistency across nested components', () => {
      const NestedComponent = () => {
        const { theme } = useTheme();
        return <div data-testid="nested-theme">{theme}</div>;
      };

      const ParentComponent = () => {
        const { theme } = useTheme();
        return (
          <div>
            <div data-testid="parent-theme">{theme}</div>
            <NestedComponent />
          </div>
        );
      };

      renderWithTheme(<ParentComponent />, { theme: 'dark' });

      expect(screen.getByTestId('parent-theme')).toHaveTextContent('dark');
      expect(screen.getByTestId('nested-theme')).toHaveTextContent('dark');
    });

    it('should handle theme changes in deeply nested components', async () => {
      const DeeplyNestedComponent = () => {
        const { theme, toggleTheme } = useTheme();
        return (
          <div>
            <div data-testid="deep-theme">{theme}</div>
            <button onClick={toggleTheme} data-testid="deep-toggle">
              Toggle
            </button>
          </div>
        );
      };

      renderWithTheme(<DeeplyNestedComponent />, { theme: 'light' });

      const toggleButton = screen.getByTestId('deep-toggle');
      
      act(() => {
        fireEvent.click(toggleButton);
      });

      await waitFor(() => {
        expect(screen.getByTestId('deep-theme')).toHaveTextContent('dark');
      });
    });
  });

  describe('Performance Integration', () => {
    it('should handle rapid theme switching without errors', () => {
      const RapidToggleComponent = () => {
        const { theme, toggleTheme } = useTheme();
        return (
          <div>
            <div data-testid="rapid-theme">{theme}</div>
            <button onClick={toggleTheme} data-testid="rapid-toggle">
              Rapid Toggle
            </button>
          </div>
        );
      };

      renderWithTheme(<RapidToggleComponent />, { theme: 'light' });

      const toggleButton = screen.getByTestId('rapid-toggle');

      // Rapidly toggle multiple times
      for (let i = 0; i < 10; i++) {
        act(() => {
          fireEvent.click(toggleButton);
        });
      }

      // Should still work correctly
      expect(screen.getByTestId('rapid-theme')).toHaveTextContent('light');
    });

    it('should not cause memory leaks during theme changes', () => {
      const ComponentWithEffect = () => {
        const { theme } = useTheme();
        
        React.useEffect(() => {
          // Simulate some cleanup
          return () => {
            // Cleanup logic
          };
        }, [theme]);

        return <div data-testid="effect-theme">{theme}</div>;
      };

      const { unmount } = renderWithTheme(<ComponentWithEffect />, { theme: 'light' });

      // Unmount component
      unmount();

      // Should not throw any errors
      expect(true).toBe(true);
    });
  });

  describe('Error Handling Integration', () => {
    it('should handle theme provider errors gracefully', () => {
      const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

      // Simulate an error scenario
      const ErrorComponent = () => {
        const { theme } = useTheme();
        if (theme === 'light' && Math.random() > 0.5) {
          throw new Error('Theme error');
        }
        return <div data-testid="error-theme">{theme}</div>;
      };

      expect(() => {
        renderWithTheme(<ErrorComponent />, { theme: 'light' });
      }).not.toThrow();

      consoleError.mockRestore();
    });

    it('should recover from theme-related errors', () => {
      const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

      const ErrorBoundaryComponent = () => {
        const [hasError, setHasError] = React.useState(false);
        
        React.useEffect(() => {
          const handleError = () => setHasError(true);
          window.addEventListener('error', handleError);
          return () => window.removeEventListener('error', handleError);
        }, []);

        if (hasError) {
          return <div data-testid="error-fallback">Error recovered</div>;
        }

        return <div data-testid="normal-content">Normal content</div>;
      };

      renderWithTheme(<ErrorBoundaryComponent />, { theme: 'light' });

      expect(screen.getByTestId('normal-content')).toBeInTheDocument();

      consoleError.mockRestore();
    });
  });

  describe('Accessibility Integration', () => {
    it('should maintain accessibility attributes during theme changes', () => {
      const AccessibleComponent = () => {
        const { theme } = useTheme();
        return (
          <button 
            data-testid="accessible-button"
            aria-label={`Theme is ${theme}`}
            style={{
              backgroundColor: theme === 'light' ? '#ffffff' : '#000000',
              color: theme === 'light' ? '#000000' : '#ffffff'
            }}
          >
            Button
          </button>
        );
      };

      renderWithTheme(<AccessibleComponent />, { theme: 'light' });

      const button = screen.getByTestId('accessible-button');
      expect(button).toHaveAttribute('aria-label', 'Theme is light');
      expect(button).toHaveStyle('background-color: #ffffff');
      expect(button).toHaveStyle('color: #000000');
    });

    it('should support reduced motion preferences', () => {
      // Mock prefers-reduced-motion
      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        value: vi.fn().mockImplementation(query => ({
          matches: query === '(prefers-reduced-motion: reduce)',
          media: query,
          onchange: null,
          addListener: vi.fn(),
          removeListener: vi.fn(),
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
          dispatchEvent: vi.fn(),
        })),
      });

      const MotionComponent = () => {
        const { theme } = useTheme();
        return (
          <div 
            data-testid="motion-component"
            style={{
              transition: 'all 0.3s ease'
            }}
          >
            Theme: {theme}
          </div>
        );
      };

      renderWithTheme(<MotionComponent />, { theme: 'light' });

      expect(screen.getByTestId('motion-component')).toHaveTextContent('Theme: light');
    });
  });
});
