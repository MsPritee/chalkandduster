/**
 * Responsive Design Tests
 * Tests responsive behavior across all components and pages
 */

import React from 'react';
import { render, screen } from '../../utils/test-utils';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import { 
  mockViewport, 
  VIEWPORTS, 
  type ViewportSize,
  expectResponsiveClasses,
  expectVisibility 
} from '../../utils/responsiveTestUtils';

// Import components to test
import { Button } from '../../global';
import Modal from '../Modal';
import Header from '../Header';
import VideoCard from '../VideoCard';
import ThemeProvider, { useTheme } from '../global/theme/ThemeProvider';

// Import pages to test
import Home from '../../pages/Home';
import About from '../../pages/About';
import Contact from '../../pages/Contact';

describe('Responsive Design Tests', () => {
  let cleanup: (() => void) | null = null;

  afterEach(() => {
    if (cleanup) {
      cleanup();
      cleanup = null;
    }
  });

  describe('Button Component', () => {
    it('adapts to different screen sizes', () => {
      const viewports: ViewportSize[] = ['mobile', 'tablet', 'desktop'];
      
      for (const viewport of viewports) {
        cleanup = mockViewport(viewport);
        
        render(<Button>Test Button</Button>);
        const button = screen.getByRole('button', { name: /test button/i });
        
        expect(button).toBeInTheDocument();
        
        // Check responsive sizing classes
        if (viewport === 'mobile') {
          expect(button).toHaveClass('px-4', 'py-2', 'text-sm');
        } else if (viewport === 'tablet') {
          expect(button).toHaveClass('px-6', 'py-3', 'text-base');
        } else if (viewport === 'desktop') {
          expect(button).toHaveClass('px-6', 'py-3', 'text-base');
        }
      }
    });

    it('handles touch interactions on mobile', () => {
      cleanup = mockViewport('mobile');
      
      render(<Button>Mobile Button</Button>);
      const button = screen.getByRole('button', { name: /mobile button/i });
      
      // Should have touch-friendly sizing on mobile
      expect(button).toHaveClass('px-4', 'py-2');
      expect(button).toHaveAttribute('type', 'button');
    });
  });

  describe('Modal Component', () => {
    it('adapts modal layout for mobile vs desktop', () => {
      const onClose = vi.fn();
      
      // Test mobile
      cleanup = mockViewport('mobile');
      render(
        <Modal isOpen={true} onClose={onClose}>
          <div>Modal Content</div>
        </Modal>
      );
      
      const modal = screen.getByRole('dialog');
      expect(modal).toBeInTheDocument();
      
      // Mobile should have full-width modal
      expect(modal).toHaveClass('w-full', 'mx-4');
      
      // Test desktop
      cleanup = mockViewport('desktop');
      render(
        <Modal isOpen={true} onClose={onClose}>
          <div>Modal Content</div>
        </Modal>
      );
      
      const desktopModal = screen.getByRole('dialog');
      expect(desktopModal).toBeInTheDocument();
      
      // Desktop should have constrained width
      expect(desktopModal).toHaveClass('max-w-2xl', 'mx-auto');
    });

    it('handles mobile viewport properly', () => {
      cleanup = mockViewport('mobile');
      
      const onClose = vi.fn();
      render(
        <Modal isOpen={true} onClose={onClose}>
          <div>Mobile Modal</div>
        </Modal>
      );
      
      // Should prevent body scroll on mobile
      expect(document.body.style.overflow).toBe('hidden');
    });
  });

  describe('Header Component', () => {
    it('adapts navigation for mobile vs desktop', () => {
      // Test mobile
      cleanup = mockViewport('mobile');
      render(<Header />);
      
      // Mobile should have hamburger menu
      const mobileMenu = screen.queryByLabelText(/menu/i);
      expect(mobileMenu).toBeInTheDocument();
      
      // Desktop navigation should be hidden on mobile
      const desktopNav = screen.queryByRole('navigation');
      if (desktopNav) {
        expect(desktopNav).toHaveClass('hidden', 'md:flex');
      }
      
      // Test desktop
      cleanup = mockViewport('desktop');
      render(<Header />);
      
      // Desktop should show full navigation
      const desktopNavMenu = screen.getByRole('navigation');
      expect(desktopNavMenu).toBeInTheDocument();
      expect(desktopNavMenu).not.toHaveClass('hidden');
    });

    it('handles mobile menu toggle', () => {
      cleanup = mockViewport('mobile');
      render(<Header />);
      
      const menuButton = screen.getByLabelText(/menu/i);
      expect(menuButton).toBeInTheDocument();
      
      // Should be touch-friendly on mobile
      expect(menuButton).toHaveClass('p-2');
    });
  });

  describe('VideoCard Component', () => {
    it('adapts video player for different screens', () => {
      const viewports: ViewportSize[] = ['mobile', 'tablet', 'desktop'];
      
      for (const viewport of viewports) {
        cleanup = mockViewport(viewport);
        
        render(
          <VideoCard
            title="Test Video"
            videoUrl="https://example.com/video.mp4"
            description="Test description"
          />
        );
        
        const card = screen.getByTitle('Test Video');
        expect(card).toBeInTheDocument();
        
        // Check responsive aspect ratio
        if (viewport === 'mobile') {
          expect(card).toHaveClass('aspect-video');
        } else if (viewport === 'desktop') {
          expect(card).toHaveClass('w-full');
        }
      }
    });

    it('handles mobile video controls', () => {
      cleanup = mockViewport('mobile');
      
      render(
        <VideoCard
          title="Mobile Video"
          videoUrl="https://example.com/video.mp4"
        />
      );
      
      const video = screen.getByTitle('Mobile Video');
      expect(video).toBeInTheDocument();
      
      // Should have mobile-friendly controls
      expect(video).toHaveAttribute('controls');
    });
  });

  describe('ThemeProvider', () => {
    it('adapts theme switching across viewports', () => {
      const viewports: ViewportSize[] = ['mobile', 'tablet', 'desktop'];
      
      for (const viewport of viewports) {
        cleanup = mockViewport(viewport);
        
        const TestComponent = () => {
          const { theme, toggleTheme } = useTheme();
          
          return (
            <div>
              <span data-testid="theme">{theme}</span>
              <button onClick={toggleTheme}>Toggle</button>
            </div>
          );
        };
        
        render(
          <ThemeProvider>
            <TestComponent />
          </ThemeProvider>
        );
        
        const themeDisplay = screen.getByTestId('theme');
        expect(themeDisplay).toBeInTheDocument();
        expect(themeDisplay).toHaveTextContent('light');
      }
    });
  });

  describe('Page Layouts', () => {
    it('Home page adapts to different viewports', () => {
      const viewports: ViewportSize[] = ['mobile', 'tablet', 'desktop'];
      
      for (const viewport of viewports) {
        cleanup = mockViewport(viewport);
        render(<Home />);
        
        // Check main heading is always present
        const mainHeading = screen.getByRole('heading', { level: 1 });
        expect(mainHeading).toBeInTheDocument();
        
        // Check responsive layout
        const container = mainHeading.closest('div');
        if (container) {
          if (viewport === 'mobile') {
            expect(container).toHaveClass('px-4', 'py-8');
          } else if (viewport === 'desktop') {
            expect(container).toHaveClass('px-8', 'py-16');
          }
        }
      }
    });

    it('About page handles responsive text layout', () => {
      const viewports: ViewportSize[] = ['mobile', 'tablet', 'desktop'];
      
      for (const viewport of viewports) {
        cleanup = mockViewport(viewport);
        render(<About />);
        
        // Check content sections
        const content = screen.getByRole('main');
        expect(content).toBeInTheDocument();
        
        // Responsive text sizing
        if (viewport === 'mobile') {
          expect(content).toHaveClass('text-sm');
        } else {
          expect(content).toHaveClass('text-base');
        }
      }
    });

    it('Contact page adapts form for mobile', () => {
      cleanup = mockViewport('mobile');
      render(<Contact />);
      
      const form = screen.getByRole('form');
      expect(form).toBeInTheDocument();
      
      // Mobile form should stack vertically
      const inputs = form.querySelectorAll('input, textarea');
      inputs.forEach(input => {
        expect(input).toHaveClass('w-full');
      });
    });
  });

  describe('Dropdown Components', () => {
    it('dropdown adapts for touch vs mouse interaction', () => {
      // Test mobile (touch)
      cleanup = mockViewport('mobile');
      
      const TestDropdown = () => {
        const [isOpen, setIsOpen] = React.useState(false);
        
        return (
          <div className="relative">
            <button 
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded"
            >
              Menu
            </button>
            {isOpen && (
              <div className="absolute top-full left-0 bg-white shadow-lg rounded p-2 w-48">
                <div className="p-2">Option 1</div>
                <div className="p-2">Option 2</div>
              </div>
            )}
          </div>
        );
      };
      
      render(<TestDropdown />);
      
      const button = screen.getByRole('button', { name: /menu/i });
      expect(button).toBeInTheDocument();
      
      // Mobile should have larger touch targets
      expect(button).toHaveClass('p-2');
      
      // Test desktop (mouse)
      cleanup = mockViewport('desktop');
      render(<TestDropdown />);
      
      const desktopButton = screen.getByRole('button', { name: /menu/i });
      expect(desktopButton).toBeInTheDocument();
    });
  });

  describe('Navigation Responsiveness', () => {
    it('navigation adapts layout across viewports', () => {
      const viewports: ViewportSize[] = ['mobile', 'tablet', 'desktop'];
      
      for (const viewport of viewports) {
        cleanup = mockViewport(viewport);
        render(<Header />);
        
        // Check navigation is always present
        const nav = screen.getByRole('navigation');
        expect(nav).toBeInTheDocument();
        
        // Check responsive classes
        if (viewport === 'mobile') {
          expect(nav).toHaveClass('hidden', 'md:flex');
        } else if (viewport === 'desktop') {
          expect(nav).toHaveClass('flex');
        }
      }
    });
  });

  describe('Media Query Integration', () => {
    it('correctly evaluates media queries', () => {
      cleanup = mockViewport('mobile');
      
      // Test mobile media queries
      expect(window.innerWidth).toBe(VIEWPORTS.mobile.width);
      expect(window.innerHeight).toBe(VIEWPORTS.mobile.height);
      
      const mobileQuery = window.matchMedia('(max-width: 768px)');
      expect(mobileQuery.matches).toBe(true);
      
      // Test desktop media queries
      cleanup = mockViewport('desktop');
      expect(window.innerWidth).toBe(VIEWPORTS.desktop.width);
      
      const desktopQuery = window.matchMedia('(min-width: 1024px)');
      expect(desktopQuery.matches).toBe(true);
    });

    it('handles orientation changes', () => {
      // Test portrait
      cleanup = mockViewport('mobile');
      const portraitQuery = window.matchMedia('(orientation: portrait)');
      expect(portraitQuery.matches).toBe(true);
      
      // Test landscape
      cleanup = mockViewport('tabletLandscape');
      const landscapeQuery = window.matchMedia('(orientation: landscape)');
      expect(landscapeQuery.matches).toBe(true);
    });
  });
});
