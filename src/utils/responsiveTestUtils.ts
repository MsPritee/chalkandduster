/**
 * Responsive Testing Utilities
 * Utilities for testing responsive design across different viewport sizes
 */

import { vi } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';

// Standard viewport sizes for testing
export const VIEWPORTS = {
  mobile: { width: 375, height: 667 },      // iPhone SE
  mobileLarge: { width: 414, height: 896 }, // iPhone 11
  tablet: { width: 768, height: 1024 },     // iPad
  tabletLandscape: { width: 1024, height: 768 }, // iPad landscape
  desktop: { width: 1280, height: 720 },    // Desktop
  desktopLarge: { width: 1920, height: 1080 }, // Large desktop
} as const;

export type ViewportSize = keyof typeof VIEWPORTS;

/**
 * Mock window.innerWidth and window.innerHeight for responsive testing
 */
export function mockViewport(size: ViewportSize) {
  const viewport = VIEWPORTS[size];
  
  // Store original values
  const originalInnerWidth = window.innerWidth;
  const originalInnerHeight = window.innerHeight;
  const originalMatchMedia = window.matchMedia;

  // Mock viewport dimensions
  Object.defineProperty(window, 'innerWidth', {
    writable: true,
    configurable: true,
    value: viewport.width,
  });

  Object.defineProperty(window, 'innerHeight', {
    writable: true,
    configurable: true,
    value: viewport.height,
  });

  // Mock matchMedia for responsive queries
  const mockMatchMedia = vi.fn().mockImplementation((query) => ({
    matches: evaluateMediaQuery(query, viewport),
    media: query,
    onchange: null,
    addListener: vi.fn(), // deprecated
    removeListener: vi.fn(), // deprecated
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));

  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: mockMatchMedia,
  });

  // Trigger resize event
  fireEvent(window, new Event('resize'));

  return {
    restore: () => {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: originalInnerWidth,
      });

      Object.defineProperty(window, 'innerHeight', {
        writable: true,
        configurable: true,
        value: originalInnerHeight,
      });

      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        configurable: true,
        value: originalMatchMedia,
      });
    },
  };
}

/**
 * Evaluate media query against viewport
 */
function evaluateMediaQuery(query: string, viewport: { width: number; height: number }): boolean {
  const { width, height } = viewport;
  
  // Simple media query evaluation for common cases
  if (query.includes('(max-width:')) {
    const maxWidth = parseInt(query.match(/\(max-width:\s*(\d+)px\)/)?.[1] || '0');
    return width <= maxWidth;
  }
  
  if (query.includes('(min-width:')) {
    const minWidth = parseInt(query.match(/\(min-width:\s*(\d+)px\)/)?.[1] || '0');
    return width >= minWidth;
  }
  
  if (query.includes('(max-height:')) {
    const maxHeight = parseInt(query.match(/\(max-height:\s*(\d+)px\)/)?.[1] || '0');
    return height <= maxHeight;
  }
  
  if (query.includes('(min-height:')) {
    const minHeight = parseInt(query.match(/\(min-height:\s*(\d+)px\)/)?.[1] || '0');
    return height >= minHeight;
  }
  
  if (query.includes('orientation: landscape')) {
    return width > height;
  }
  
  if (query.includes('orientation: portrait')) {
    return height > width;
  }
  
  return false;
}

/**
 * Test component across multiple viewport sizes
 */
export async function testResponsive(
  component: () => void,
  viewports: ViewportSize[] = Object.keys(VIEWPORTS) as ViewportSize[]
) {
  const results: Record<ViewportSize, { passed: boolean; error?: string }> = {} as any;
  
  for (const viewport of viewports) {
    try {
      const cleanup = mockViewport(viewport);
      await component();
      cleanup();
      results[viewport] = { passed: true };
    } catch (error) {
      results[viewport] = { 
        passed: false, 
        error: error instanceof Error ? error.message : String(error) 
      };
    }
  }
  
  return results;
}

/**
 * Check if element has responsive classes
 */
export function expectResponsiveClasses(
  element: HTMLElement,
  expectedClasses: Partial<Record<ViewportSize, string[]>>
) {
  const actualClasses = element.className.split(' ').filter(Boolean);
  
  for (const [viewport, classes] of Object.entries(expectedClasses)) {
    if (classes) {
      for (const cls of classes) {
        if (viewport === 'mobile' && !actualClasses.some(c => c.includes(cls))) {
          throw new Error(`Expected mobile class '${cls}' not found in '${actualClasses.join(' ')}'`);
        }
      }
    }
  }
}

/**
 * Helper to test visibility across viewports
 */
export function expectVisibility(
  element: HTMLElement,
  visibility: Partial<Record<ViewportSize, boolean>>
) {
  for (const [viewport, shouldBeVisible] of Object.entries(visibility)) {
    const isVisible = element.style.display !== 'none' && 
                   !element.classList.contains('hidden') &&
                   element.offsetParent !== null;
    
    if (shouldBeVisible && !isVisible) {
      throw new Error(`Element should be visible on ${viewport} but is hidden`);
    }
    
    if (!shouldBeVisible && isVisible) {
      throw new Error(`Element should be hidden on ${viewport} but is visible`);
    }
  }
}
