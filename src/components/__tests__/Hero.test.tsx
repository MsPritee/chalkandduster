import { render, screen } from '../../utils/test-utils';
import { vi } from 'vitest';
import Hero from '../Hero';

// Mock Play icon
vi.mock('lucide-react', () => ({
  Play: () => <svg data-testid="play-icon"><title>Play</title></svg>,
}));

describe('Hero Component', () => {

  it('renders main heading correctly', () => {
    render(<Hero />);
    
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    expect(screen.getByText(/learn mathematics/i)).toBeInTheDocument();
    expect(screen.getByText(/chalk and duster/i)).toBeInTheDocument();
  });

  it('renders subtitle text', () => {
    render(<Hero />);
    
    expect(screen.getByText(/join our community of learners/i)).toBeInTheDocument();
    expect(screen.getByText(/master mathematics through engaging video lessons/i)).toBeInTheDocument();
  });

  it('renders action buttons', () => {
    render(<Hero />);
    
    expect(screen.getByRole('link', { name: /watch latest videos/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /browse notes/i })).toBeInTheDocument();
  });

  it('renders video iframe', () => {
    render(<Hero />);
    
    const iframe = screen.getByTitle('Latest Videos');
    expect(iframe).toBeInTheDocument();
    expect(iframe).toHaveAttribute('src', 'https://www.youtube.com/embed/FJTueT9uYmw');
  });

  it('has proper accessibility attributes on buttons', () => {
    render(<Hero />);
    
    const watchButton = screen.getByRole('link', { name: /watch latest videos/i });
    expect(watchButton).toHaveAttribute('aria-label', 'Watch latest videos');
    
    const browseButton = screen.getByRole('link', { name: /browse notes/i });
    expect(browseButton).toHaveAttribute('aria-label', 'Browse notes');
  });

  it('has play icon in watch button', () => {
    render(<Hero />);
    
    expect(screen.getByTestId('play-icon')).toBeInTheDocument();
  });

  it('applies responsive classes to heading', () => {
    render(<Hero />);
    
    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading).toHaveClass('text-3xl', 'sm:text-4xl', 'lg:text-5xl', 'xl:text-6xl');
  });

  it('applies responsive classes to subtitle', () => {
    render(<Hero />);
    
    const subtitle = screen.getByText(/join our community of learners/i);
    expect(subtitle).toHaveClass('text-base', 'sm:text-lg');
  });

  it('applies responsive classes to buttons', () => {
    render(<Hero />);
    
    const buttons = screen.getAllByRole('link');
    buttons.forEach(button => {
      expect(button).toHaveClass('w-full', 'sm:w-auto');
    });
  });

  it('has proper button layout classes', () => {
    render(<Hero />);
    
    const buttonContainer = screen.getByRole('link', { name: /watch latest videos/i }).parentElement;
    expect(buttonContainer).toHaveClass('flex-col', 'sm:flex-row', 'gap-3', 'sm:gap-4');
  });

  it('has proper text alignment on mobile', () => {
    render(<Hero />);
    
    const textContainer = screen.getByRole('heading', { level: 1 }).parentElement;
    expect(textContainer).toHaveClass('text-center', 'lg:text-left');
  });

  it('has proper video container classes', () => {
    render(<Hero />);
    
    const videoContainer = screen.getByTitle('Latest Videos').parentElement;
    expect(videoContainer).toHaveClass('aspect-video', 'rounded-xl', 'overflow-hidden', 'shadow-xl');
  });

  it('has responsive video container with minimum heights', () => {
    render(<Hero />);
    
    const videoContainer = screen.getByTitle('Latest Videos').parentElement;
    expect(videoContainer).toHaveClass('min-h-[300px]', 'sm:min-h-[350px]', 'lg:min-h-[400px]');
  });

  it('has proper aspect ratio classes', () => {
    render(<Hero />);
    
    const videoContainer = screen.getByTitle('Latest Videos').parentElement;
    expect(videoContainer).toHaveClass('aspect-video', 'sm:aspect-[16/9]', 'lg:aspect-[16/10]');
  });

  it('has proper grid layout', () => {
    render(<Hero />);
    
    const gridContainer = screen.getByRole('heading', { level: 1 }).parentElement?.parentElement;
    expect(gridContainer).toHaveClass('grid', 'grid-cols-1', 'lg:grid-cols-2');
  });

  it('has proper spacing classes', () => {
    render(<Hero />);
    
    const gridContainer = screen.getByRole('heading', { level: 1 }).parentElement?.parentElement;
    expect(gridContainer).toHaveClass('gap-8', 'lg:gap-12');
  });

  it('has proper container positioning', () => {
    render(<Hero />);
    
    const videoSection = screen.getByTitle('Latest Videos').parentElement?.parentElement;
    expect(videoSection).toHaveClass('order-first', 'lg:order-last');
  });

  it('has proper background gradient', () => {
    render(<Hero />);
    
    const heroSection = screen.getByRole('heading', { level: 1 }).parentElement?.parentElement?.parentElement;
    expect(heroSection).toHaveClass('bg-gradient-to-br', 'from-indigo-50', 'to-white');
  });

  it('has loading optimization on iframe', () => {
    render(<Hero />);
    
    const iframe = screen.getByTitle('Latest Videos');
    expect(iframe).toHaveAttribute('loading', 'lazy');
  });

  it('has proper iframe permissions', () => {
    render(<Hero />);
    
    const iframe = screen.getByTitle('Latest Videos');
    expect(iframe).toHaveAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture');
  });

  it('has proper responsive padding', () => {
    render(<Hero />);
    
    const container = screen.getByRole('heading', { level: 1 }).parentElement?.parentElement?.parentElement;
    expect(container).toHaveClass('py-16', 'sm:py-20', 'lg:py-24');
  });

  it('has proper max-width on text content', () => {
    render(<Hero />);
    
    const subtitle = screen.getByText(/join our community of learners/i);
    expect(subtitle).toHaveClass('max-w-2xl', 'mx-auto', 'lg:mx-0');
  });

  it('has proper button justification classes', () => {
    render(<Hero />);
    
    const buttonContainer = screen.getByRole('link', { name: /watch latest videos/i }).parentElement;
    expect(buttonContainer).toHaveClass('justify-center', 'lg:justify-start');
  });

  it('has proper margin on video section', () => {
    render(<Hero />);
    
    const videoSection = screen.getByTitle('Latest Videos').parentElement?.parentElement;
    expect(videoSection).toHaveClass('mb-8', 'lg:mb-0');
  });
});
