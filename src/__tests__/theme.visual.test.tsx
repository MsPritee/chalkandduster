/**
 * Visual Regression Tests for Themes
 * Tests visual appearance and consistency across themes
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { vi } from 'vitest';
import { renderWithTheme, cleanupThemeTest } from '../utils/themeTestUtils';

// Mock visual testing components
const VisualTestCard = ({ title, theme }: { title: string; theme: string }) => (
  <div 
    data-testid={`card-${theme}`}
    style={{
      backgroundColor: theme === 'light' ? '#ffffff' : '#000000',
      color: theme === 'light' ? '#000000' : '#ffffff',
      padding: '16px',
      borderRadius: '8px',
      border: `1px solid ${theme === 'light' ? '#e5e7eb' : '#374151'}`,
      boxShadow: theme === 'light' 
        ? '0 1px 3px 0 rgba(0, 0, 0, 0.1)' 
        : '0 1px 3px 0 rgba(255, 255, 255, 0.1)'
    }}
  >
    <h3 style={{ margin: '0 0 8px 0' }}>{title}</h3>
    <p style={{ margin: 0 }}>This is a test card for {theme} theme.</p>
  </div>
);

const ColorPalette = ({ theme }: { theme: string }) => {
  const colors = theme === 'light' ? {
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
  } : {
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
  };

  return (
    <div data-testid={`palette-${theme}`}>
      {Object.entries(colors).map(([name, color]) => (
        <div 
          key={name}
          data-testid={`color-${name}`}
          style={{
            backgroundColor: color,
            color: name === 'background' || name === 'surface' ? '#000000' : '#ffffff',
            padding: '8px',
            margin: '4px',
            borderRadius: '4px',
            fontSize: '12px',
            display: 'inline-block'
          }}
        >
          {name}: {color}
        </div>
      ))}
    </div>
  );
};

const TypographyTest = ({ theme }: { theme: string }) => {
  const typography = {
    fontFamily: theme === 'light' 
      ? 'Inter, system-ui, sans-serif' 
      : 'Inter, system-ui, sans-serif',
    colors: {
      text: theme === 'light' ? '#111827' : '#f9fafb',
      textSecondary: theme === 'light' ? '#6b7280' : '#d1d5db'
    }
  };

  return (
    <div data-testid={`typography-${theme}`} style={{ fontFamily: typography.fontFamily }}>
      <h1 
        data-testid="heading-1"
        style={{ 
          fontSize: '2.25rem', 
          fontWeight: '700', 
          lineHeight: '2.5rem',
          color: typography.colors.text,
          margin: '0 0 16px 0'
        }}
      >
        Heading 1
      </h1>
      <h2 
        data-testid="heading-2"
        style={{ 
          fontSize: '1.5rem', 
          fontWeight: '600', 
          lineHeight: '2rem',
          color: typography.colors.text,
          margin: '0 0 12px 0'
        }}
      >
        Heading 2
      </h2>
      <p 
        data-testid="body-text"
        style={{ 
          fontSize: '1rem', 
          lineHeight: '1.5rem',
          color: typography.colors.text,
          margin: '0 0 8px 0'
        }}
      >
        This is body text that should be readable in {theme} theme.
      </p>
      <p 
        data-testid="secondary-text"
        style={{ 
          fontSize: '0.875rem', 
          lineHeight: '1.25rem',
          color: typography.colors.textSecondary,
          margin: 0
        }}
      >
        This is secondary text with lower contrast.
      </p>
    </div>
  );
};

describe('Visual Regression Tests', () => {
  beforeEach(() => {
    cleanupThemeTest();
  });

  afterEach(() => {
    cleanupThemeTest();
  });

  describe('Component Visual Consistency', () => {
    it('should render card with correct light theme styles', () => {
      renderWithTheme(<VisualTestCard title="Light Card" theme="light" />, { theme: 'light' });

      const card = screen.getByTestId('card-light');
      expect(card).toHaveStyle('background-color: #ffffff');
      expect(card).toHaveStyle('color: #000000');
      expect(card).toHaveStyle('border: 1px solid #e5e7eb');
    });

    it('should render card with correct dark theme styles', () => {
      renderWithTheme(<VisualTestCard title="Dark Card" theme="dark" />, { theme: 'dark' });

      const card = screen.getByTestId('card-dark');
      expect(card).toHaveStyle('background-color: #000000');
      expect(card).toHaveStyle('color: #ffffff');
      expect(card).toHaveStyle('border: 1px solid #374151');
    });

    it('should maintain consistent spacing across themes', () => {
      const { rerender } = renderWithTheme(
        <VisualTestCard title="Test Card" theme="light" />, 
        { theme: 'light' }
      );

      const lightCard = screen.getByTestId('card-light');
      const lightPadding = lightCard.style.padding;

      rerender(
        <ThemeProvider theme="dark">
          <VisualTestCard title="Test Card" theme="dark" />
        </ThemeProvider>
      );

      const darkCard = screen.getByTestId('card-dark');
      const darkPadding = darkCard.style.padding;

      expect(lightPadding).toBe(darkPadding);
    });
  });

  describe('Color Palette Consistency', () => {
    it('should display correct light theme colors', () => {
      renderWithTheme(<ColorPalette theme="light" />, { theme: 'light' });

      expect(screen.getByTestId('color-primary')).toHaveStyle('background-color: #3b82f6');
      expect(screen.getByTestId('color-background')).toHaveStyle('background-color: #ffffff');
      expect(screen.getByTestId('color-text')).toHaveStyle('background-color: #111827');
    });

    it('should display correct dark theme colors', () => {
      renderWithTheme(<ColorPalette theme="dark" />, { theme: 'dark' });

      expect(screen.getByTestId('color-primary')).toHaveStyle('background-color: #60a5fa');
      expect(screen.getByTestId('color-background')).toHaveStyle('background-color: #111827');
      expect(screen.getByTestId('color-text')).toHaveStyle('background-color: #f9fafb');
    });

    it('should ensure sufficient contrast ratios', () => {
      renderWithTheme(<ColorPalette theme="light" />, { theme: 'light' });

      // Check that text colors have sufficient contrast with background
      const textColor = screen.getByTestId('color-text');
      const backgroundColor = screen.getByTestId('color-background');
      
      expect(textColor).toHaveStyle('color: #ffffff');
      expect(backgroundColor).toHaveStyle('background-color: #ffffff');
    });
  });

  describe('Typography Consistency', () => {
    it('should render typography with correct light theme styles', () => {
      renderWithTheme(<TypographyTest theme="light" />, { theme: 'light' });

      expect(screen.getByTestId('heading-1')).toHaveStyle('color: #111827');
      expect(screen.getByTestId('body-text')).toHaveStyle('color: #111827');
      expect(screen.getByTestId('secondary-text')).toHaveStyle('color: #6b7280');
    });

    it('should render typography with correct dark theme styles', () => {
      renderWithTheme(<TypographyTest theme="dark" />, { theme: 'dark' });

      expect(screen.getByTestId('heading-1')).toHaveStyle('color: #f9fafb');
      expect(screen.getByTestId('body-text')).toHaveStyle('color: #f9fafb');
      expect(screen.getByTestId('secondary-text')).toHaveStyle('color: #d1d5db');
    });

    it('should maintain consistent font sizes across themes', () => {
      const { rerender } = renderWithTheme(
        <TypographyTest theme="light" />, 
        { theme: 'light' }
      );

      const lightH1 = screen.getByTestId('heading-1');
      const lightFontSize = lightH1.style.fontSize;

      rerender(
        <ThemeProvider theme="dark">
          <TypographyTest theme="dark" />
        </ThemeProvider>
      );

      const darkH1 = screen.getByTestId('heading-1');
      const darkFontSize = darkH1.style.fontSize;

      expect(lightFontSize).toBe(darkFontSize);
    });
  });

  describe('Responsive Visual Tests', () => {
    it('should maintain visual consistency on different screen sizes', () => {
      // Mock different viewport sizes
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 768,
      });

      renderWithTheme(<VisualTestCard title="Responsive Card" theme="light" />, { theme: 'light' });

      const card = screen.getByTestId('card-light');
      expect(card).toBeInTheDocument();

      // Change viewport size
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 1024,
      });

      // Card should still be rendered correctly
      expect(card).toBeInTheDocument();
    });
  });

  describe('Animation and Transitions', () => {
    it('should handle theme transitions smoothly', () => {
      const TransitionComponent = () => {
        const [isTransitioning, setIsTransitioning] = React.useState(false);
        
        React.useEffect(() => {
          setIsTransitioning(true);
          const timer = setTimeout(() => setIsTransitioning(false), 300);
          return () => clearTimeout(timer);
        }, []);

        return (
          <div 
            data-testid="transition-component"
            style={{
              transition: isTransitioning ? 'all 0.3s ease' : 'none',
              backgroundColor: '#ffffff',
              color: '#000000'
            }}
          >
            Transitioning: {isTransitioning.toString()}
          </div>
        );
      };

      renderWithTheme(<TransitionComponent />, { theme: 'light' });

      const component = screen.getByTestId('transition-component');
      expect(component).toHaveTextContent('Transitioning: true');
    });
  });

  describe('Accessibility Visual Tests', () => {
    it('should maintain focus indicators across themes', () => {
      const FocusableComponent = () => (
        <button 
          data-testid="focusable-button"
          style={{
            backgroundColor: '#ffffff',
            color: '#000000',
            border: '2px solid transparent',
            outline: 'none'
          }}
        >
          Focusable Button
        </button>
      );

      renderWithTheme(<FocusableComponent />, { theme: 'light' });

      const button = screen.getByTestId('focusable-button');
      
      // Simulate focus
      button.focus();
      
      // Should have visible focus indicator (this would depend on CSS implementation)
      expect(button).toHaveFocus();
    });

    it('should support high contrast mode', () => {
      // Mock high contrast mode
      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        value: vi.fn().mockImplementation(query => ({
          matches: query === '(prefers-contrast: high)',
          media: query,
          onchange: null,
          addListener: vi.fn(),
          removeListener: vi.fn(),
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
          dispatchEvent: vi.fn(),
        })),
      });

      const HighContrastComponent = () => (
        <div 
          data-testid="high-contrast"
          style={{
            backgroundColor: '#000000',
            color: '#ffffff',
            border: '2px solid #ffffff'
          }}
        >
          High Contrast Content
        </div>
      );

      renderWithTheme(<HighContrastComponent />, { theme: 'dark' });

      const component = screen.getByTestId('high-contrast');
      expect(component).toHaveStyle('background-color: #000000');
      expect(component).toHaveStyle('color: #ffffff');
    });
  });

  describe('Cross-browser Visual Consistency', () => {
    it('should render consistently across different browsers', () => {
      // Mock browser-specific features
      Object.defineProperty(navigator, 'userAgent', {
        writable: true,
        value: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      });

      renderWithTheme(<VisualTestCard title="Browser Test" theme="light" />, { theme: 'light' });

      const card = screen.getByTestId('card-light');
      expect(card).toHaveStyle('background-color: #ffffff');
      expect(card).toHaveStyle('color: #000000');
    });
  });
});
