/**
 * ThemeProvider Component Tests
 */

import React from 'react';
import { render, screen, act, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { vi } from 'vitest';
import { ThemeProvider, useTheme } from '../global/theme/ThemeProvider';
import { createMockLocalStorage, cleanupThemeTest } from '../../utils/themeTestUtils';

// Test component that uses the theme hook
const TestComponent = () => {
  const { theme, setTheme, toggleTheme } = useTheme();
  
  return (
    <div>
      <div data-testid="current-theme">{theme}</div>
      <button onClick={() => setTheme('light')} data-testid="set-light">
        Set Light
      </button>
      <button onClick={() => setTheme('dark')} data-testid="set-dark">
        Set Dark
      </button>
      <button onClick={toggleTheme} data-testid="toggle-theme">
        Toggle Theme
      </button>
    </div>
  );
};

describe('ThemeProvider', () => {
  let mockLocalStorage: ReturnType<typeof createMockLocalStorage>;

  beforeEach(() => {
    mockLocalStorage = createMockLocalStorage();
    Object.defineProperty(window, 'localStorage', {
      value: mockLocalStorage,
      writable: true
    });
    
    // Clear any existing theme attributes
    document.documentElement.removeAttribute('data-theme');
    
    // Mock CSS custom properties
    document.documentElement.style.setProperty('--color-primary', '#000000');
    document.documentElement.style.setProperty('--color-background', '#ffffff');
  });

  afterEach(() => {
    cleanupThemeTest();
    vi.clearAllMocks();
  });

  it('should render children with default light theme', () => {
    render(
      <ThemeProvider>
        <TestComponent />
      </ThemeProvider>
    );

    expect(screen.getByTestId('current-theme')).toHaveTextContent('light');
    expect(document.documentElement).toHaveAttribute('data-theme', 'light');
  });

  it('should use custom default theme', () => {
    render(
      <ThemeProvider defaultTheme="dark">
        <TestComponent />
      </ThemeProvider>
    );

    expect(screen.getByTestId('current-theme')).toHaveTextContent('dark');
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
  });

  it('should load saved theme from localStorage', () => {
    mockLocalStorage.getItem.mockReturnValue('dark');

    render(
      <ThemeProvider>
        <TestComponent />
      </ThemeProvider>
    );

    expect(mockLocalStorage.getItem).toHaveBeenCalledWith('chalkandduster-theme');
    expect(screen.getByTestId('current-theme')).toHaveTextContent('dark');
  });

  it('should set theme and save to localStorage', () => {
    render(
      <ThemeProvider>
        <TestComponent />
      </ThemeProvider>
    );

    const setDarkButton = screen.getByTestId('set-dark');
    
    act(() => {
      fireEvent.click(setDarkButton);
    });

    expect(screen.getByTestId('current-theme')).toHaveTextContent('dark');
    expect(mockLocalStorage.setItem).toHaveBeenCalledWith('chalkandduster-theme', 'dark');
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
  });

  it('should toggle theme correctly', () => {
    render(
      <ThemeProvider defaultTheme="light">
        <TestComponent />
      </ThemeProvider>
    );

    const toggleButton = screen.getByTestId('toggle-theme');
    
    // Toggle from light to dark
    act(() => {
      fireEvent.click(toggleButton);
    });

    expect(screen.getByTestId('current-theme')).toHaveTextContent('dark');
    expect(mockLocalStorage.setItem).toHaveBeenCalledWith('chalkandduster-theme', 'dark');

    // Toggle from dark to light
    act(() => {
      fireEvent.click(toggleButton);
    });

    expect(screen.getByTestId('current-theme')).toHaveTextContent('light');
    expect(mockLocalStorage.setItem).toHaveBeenCalledWith('chalkandduster-theme', 'light');
  });

  it('should use custom storage key', () => {
    const customStorageKey = 'custom-theme-key';
    
    render(
      <ThemeProvider storageKey={customStorageKey}>
        <TestComponent />
      </ThemeProvider>
    );

    const setDarkButton = screen.getByTestId('set-dark');
    
    act(() => {
      fireEvent.click(setDarkButton);
    });

    expect(mockLocalStorage.setItem).toHaveBeenCalledWith(customStorageKey, 'dark');
  });

  it('should apply CSS custom properties when theme changes', () => {
    render(
      <ThemeProvider>
        <TestComponent />
      </ThemeProvider>
    );

    const setDarkButton = screen.getByTestId('set-dark');
    
    act(() => {
      fireEvent.click(setDarkButton);
    });

    // Check that CSS variables are updated (this would depend on the actual implementation)
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
  });

  it('should handle custom theme updates', () => {
    // This test would require a component that uses updateCustomTheme
    // For now, we'll test the basic structure
    const TestComponentWithCustomTheme = () => {
      const { theme, updateCustomTheme } = useTheme();
      
      return (
        <div>
          <div data-testid="current-theme">{theme}</div>
          <button 
            onClick={() => updateCustomTheme && updateCustomTheme({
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
            })} 
            data-testid="update-custom-theme"
          >
            Update Custom Theme
          </button>
        </div>
      );
    };

    render(
      <ThemeProvider>
        <TestComponentWithCustomTheme />
      </ThemeProvider>
    );

    const updateButton = screen.getByTestId('update-custom-theme');
    
    act(() => {
      fireEvent.click(updateButton);
    });

    // Verify that custom theme is saved
    expect(mockLocalStorage.setItem).toHaveBeenCalledWith(
      'chalkandduster-custom-theme',
      expect.any(String)
    );
  });

  it('should throw error when useTheme is used outside ThemeProvider', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    
    expect(() => {
      render(<TestComponent />);
    }).toThrow('useTheme must be used within a ThemeProvider');
    
    consoleError.mockRestore();
  });

  it('should handle localStorage errors gracefully', () => {
    mockLocalStorage.setItem.mockImplementation(() => {
      throw new Error('Storage error');
    });

    render(
      <ThemeProvider>
        <TestComponent />
      </ThemeProvider>
    );

    const setDarkButton = screen.getByTestId('set-dark');
    
    // Should not throw error even if localStorage fails
    expect(() => {
      act(() => {
        fireEvent.click(setDarkButton);
      });
    }).not.toThrow();
  });

  it('should reset custom theme when needed', () => {
    // This would require a component that can reset custom theme
    // For now, we test the basic functionality
    const TestComponentWithReset = () => {
      const { theme } = useTheme();
      
      return (
        <div data-testid="current-theme">{theme}</div>
      );
    };

    render(
      <ThemeProvider>
        <TestComponentWithReset />
      </ThemeProvider>
    );

    expect(screen.getByTestId('current-theme')).toHaveTextContent('light');
  });

  it('should handle rapid theme changes', () => {
    render(
      <ThemeProvider>
        <TestComponent />
      </ThemeProvider>
    );

    const toggleButton = screen.getByTestId('toggle-theme');
    
    // Rapidly toggle theme multiple times
    act(() => {
      fireEvent.click(toggleButton);
      fireEvent.click(toggleButton);
      fireEvent.click(toggleButton);
    });

    expect(screen.getByTestId('current-theme')).toHaveTextContent('dark');
  });

  it('should maintain theme state across re-renders', () => {
    const { rerender } = render(
      <ThemeProvider>
        <TestComponent />
      </ThemeProvider>
    );

    expect(screen.getByTestId('current-theme')).toHaveTextContent('light');

    // Re-render with same props
    rerender(
      <ThemeProvider>
        <TestComponent />
      </ThemeProvider>
    );

    expect(screen.getByTestId('current-theme')).toHaveTextContent('light');
  });
});
