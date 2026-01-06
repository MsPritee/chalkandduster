import { render, screen, userEvent } from '../../utils/test-utils';
import { vi } from 'vitest';
import Header from '../Header';

// Mock the ThemeToggle component
vi.mock('../ThemeToggle', () => ({
  default: () => <button data-testid="theme-toggle">Theme Toggle</button>,
}));

describe('Header Component', () => {
  const user = userEvent.setup();

  beforeEach(() => {
    // Reset window scroll position
    window.scrollTo = vi.fn();
  });

  it('renders header with navigation links', () => {
    render(<Header />);
    
    expect(screen.getByRole('navigation', { name: /global/i })).toBeInTheDocument();
    expect(screen.getByText(/home/i)).toBeInTheDocument();
    expect(screen.getByText(/about/i)).toBeInTheDocument();
    expect(screen.getByText(/notes/i)).toBeInTheDocument();
    expect(screen.getByText(/quiz/i)).toBeInTheDocument();
    expect(screen.getByText(/contact/i)).toBeInTheDocument();
  });

  it('displays logo with proper alt text', () => {
    render(<Header />);
    
    const logo = screen.getByAltText(/chalk and duster logo/i);
    expect(logo).toBeInTheDocument();
  });

  it('shows mobile menu button on small screens', () => {
    // Mock mobile viewport
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 500,
    });

    render(<Header />);
    
    const mobileMenuButton = screen.getByRole('button', { name: /open mobile menu/i });
    expect(mobileMenuButton).toBeInTheDocument();
    expect(mobileMenuButton).toHaveAttribute('aria-expanded', 'false');
  });

  it('opens mobile menu when button is clicked', async () => {
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 500,
    });

    render(<Header />);
    
    const mobileMenuButton = screen.getByRole('button', { name: /open mobile menu/i });
    await user.click(mobileMenuButton);
    
    expect(mobileMenuButton).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('dialog', { name: /mobile menu/i })).toBeInTheDocument();
  });

  it('closes mobile menu when close button is clicked', async () => {
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 500,
    });

    render(<Header />);
    
    // Open mobile menu first
    const openButton = screen.getByRole('button', { name: /open mobile menu/i });
    await user.click(openButton);
    
    // Then close it
    const closeButton = screen.getByRole('button', { name: /close mobile menu/i });
    await user.click(closeButton);
    
    expect(screen.queryByRole('dialog', { name: /mobile menu/i })).not.toBeInTheDocument();
  });

  it('closes mobile menu when navigation link is clicked', async () => {
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 500,
    });

    render(<Header />);
    
    // Open mobile menu
    const openButton = screen.getByRole('button', { name: /open mobile menu/i });
    await user.click(openButton);
    
    // Click on a navigation link
    const notesLink = screen.getByRole('link', { name: /navigate to notes page/i });
    await user.click(notesLink);
    
    expect(screen.queryByRole('dialog', { name: /mobile menu/i })).not.toBeInTheDocument();
  });

  it('closes mobile menu when backdrop is clicked', async () => {
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 500,
    });

    render(<Header />);
    
    // Open mobile menu
    const openButton = screen.getByRole('button', { name: /open mobile menu/i });
    await user.click(openButton);
    
    // Click on backdrop
    const backdrop = screen.getByText(''); // The backdrop has aria-hidden="true"
    await user.click(backdrop);
    
    expect(screen.queryByRole('dialog', { name: /mobile menu/i })).not.toBeInTheDocument();
  });

  it('has proper accessibility attributes', () => {
    render(<Header />);
    
    // Check navigation role and label
    const navigation = screen.getByRole('navigation', { name: /global/i });
    expect(navigation).toBeInTheDocument();
    
    // Check link accessibility
    const links = screen.getAllByRole('link');
    links.forEach(link => {
      expect(link).toHaveAttribute('aria-label');
    });
  });

  it('displays desktop navigation on large screens', () => {
    // Mock desktop viewport
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 1200,
    });

    render(<Header />);
    
    // Should not show mobile menu button
    expect(screen.queryByRole('button', { name: /open mobile menu/i })).not.toBeInTheDocument();
    
    // Should show desktop navigation
    expect(screen.getByRole('navigation', { name: /main navigation/i })).toBeInTheDocument();
  });

  it('includes theme toggle on both mobile and desktop', () => {
    render(<Header />);
    
    const themeToggles = screen.getAllByTestId('theme-toggle');
    expect(themeToggles.length).toBeGreaterThan(0);
  });
});
