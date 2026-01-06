/**
 * Basic Responsive Design Tests
 * Tests responsive behavior across key components
 */

import React from 'react';
import { render, screen } from '../../utils/test-utils';
import { vi, describe, it, expect, afterEach } from 'vitest';

// Import components to test
import { Button } from '../../global';
import Header from '../Header';

// Simple viewport mock
function mockViewport(width: number, height: number) {
  Object.defineProperty(window, 'innerWidth', {
    writable: true,
    configurable: true,
    value: width,
  });

  Object.defineProperty(window, 'innerHeight', {
    writable: true,
    configurable: true,
    value: height,
  });

  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: vi.fn().mockImplementation((query) => ({
      matches: query.includes('(max-width:') ? width <= parseInt(query.match(/\d+/)?.[0] || '0') : query.includes('(min-width:') ? width >= parseInt(query.match(/\d+/)?.[0] || '0') : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

describe('Basic Responsive Tests', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Button Component', () => {
    it('renders correctly on mobile', () => {
      mockViewport(375, 667);
      
      render(<Button>Mobile Button</Button>);
      const button = screen.getByRole('button', { name: /mobile button/i });
      
      expect(button).toBeInTheDocument();
      expect(button).toHaveClass('px-4', 'py-2', 'text-sm');
    });

    it('renders correctly on desktop', () => {
      mockViewport(1280, 720);
      
      render(<Button>Desktop Button</Button>);
      const button = screen.getByRole('button', { name: /desktop button/i });
      
      expect(button).toBeInTheDocument();
      // Check for responsive classes (actual component uses theme classes)
      expect(button).toHaveClass('px-4', 'sm:px-6', 'py-2', 'sm:py-3', 'text-sm', 'sm:text-base');
    });
  });

  describe('Header Component', () => {
    it('shows mobile menu on small screens', () => {
      mockViewport(375, 667);
      
      render(<Header />);
      
      // Should have hamburger menu on mobile (look for menu button)
      const menuButton = screen.queryByLabelText(/open mobile menu/i);
      expect(menuButton).toBeInTheDocument();
    });

    it('shows desktop navigation on large screens', () => {
      mockViewport(1280, 720);
      
      render(<Header />);
      
      // Should have full navigation on desktop (there are multiple nav elements, get the main one)
      const navs = screen.getAllByRole('navigation');
      expect(navs.length).toBeGreaterThan(0);
      
      // Check for main navigation (not mobile menu)
      const mainNav = navs.find(nav => 
        nav.classList.contains('lg:flex') || 
        nav.classList.contains('hidden')
      );
      expect(mainNav).toBeInTheDocument();
      
      // Check that header uses full width on large screens
      const header = document.querySelector('header');
      expect(header).toHaveClass('bg-background', 'shadow-theme-sm');
      
      // Check that nav is full width
      const nav = document.querySelector('nav');
      expect(nav).toHaveClass('w-full');
    });
  });

  describe('Media Queries', () => {
    it('correctly evaluates mobile media queries', () => {
      mockViewport(375, 667);
      
      const mobileQuery = window.matchMedia('(max-width: 768px)');
      expect(mobileQuery.matches).toBe(true);
    });

    it('correctly evaluates desktop media queries', () => {
      mockViewport(1280, 720);
      
      const desktopQuery = window.matchMedia('(min-width: 1024px)');
      expect(desktopQuery.matches).toBe(true);
    });
  });
});
