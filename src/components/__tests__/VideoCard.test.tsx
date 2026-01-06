import { render, screen } from '../../utils/test-utils';
import VideoCard from '../VideoCard';

describe('VideoCard Component', () => {
  const defaultProps = {
    title: 'Test Video Title',
    description: 'This is a test video description',
    videoId: 'test-video-id',
  };

  it('renders video card with correct content', () => {
    render(<VideoCard {...defaultProps} />);
    
    expect(screen.getByText('Test Video Title')).toBeInTheDocument();
    expect(screen.getByText('This is a test video description')).toBeInTheDocument();
  });

  it('renders YouTube iframe with correct src', () => {
    render(<VideoCard {...defaultProps} />);
    
    const iframe = screen.getByTitle('Test Video Title');
    expect(iframe).toBeInTheDocument();
    expect(iframe).toHaveAttribute('src', 'https://www.youtube.com/embed/test-video-id');
  });

  it('has proper accessibility attributes', () => {
    render(<VideoCard {...defaultProps} />);
    
    const iframe = screen.getByTitle('Test Video Title');
    expect(iframe).toHaveAttribute('title', 'Test Video Title');
    expect(iframe).toHaveAttribute('allowFullScreen');
  });

  it('applies correct CSS classes', () => {
    render(<VideoCard {...defaultProps} />);
    
    const card = screen.getByTitle('Test Video Title').closest('div');
    expect(card).toHaveClass('bg-white', 'rounded-2xl', 'shadow-lg', 'overflow-hidden');
  });

  it('has responsive aspect ratio container', () => {
    render(<VideoCard {...defaultProps} />);
    
    const container = screen.getByTitle('Test Video Title').parentElement;
    expect(container).toHaveClass('aspect-video', 'bg-gray-100', 'relative');
  });

  it('has loading optimization', () => {
    render(<VideoCard {...defaultProps} />);
    
    const iframe = screen.getByTitle('Test Video Title');
    expect(iframe).toHaveAttribute('loading', 'lazy');
  });

  it('clips long text with line clamping', () => {
    const longTitle = 'This is a very long video title that should be truncated when displayed in the card to maintain consistent layout';
    const longDescription = 'This is a very long description that should also be truncated to maintain consistent card heights and layout across different video cards in the grid layout';
    
    render(
      <VideoCard 
        title={longTitle}
        description={longDescription}
        videoId="test-video-id"
      />
    );
    
    const titleElement = screen.getByRole('heading');
    expect(titleElement).toHaveClass('line-clamp-2');
    
    const descriptionElement = screen.getByText(longDescription);
    expect(descriptionElement).toHaveClass('line-clamp-3');
  });

  it('has proper responsive padding', () => {
    render(<VideoCard {...defaultProps} />);
    
    const contentContainer = screen.getByText('This is a test video description').parentElement;
    expect(contentContainer).toHaveClass('p-4', 'sm:p-6');
  });

  it('has hover effects', () => {
    render(<VideoCard {...defaultProps} />);
    
    const card = screen.getByTitle('Test Video Title').closest('div');
    expect(card).toHaveClass('transform', 'transition-all', 'duration-300', 'hover:scale-[1.02]');
  });

  it('has full width for responsive layout', () => {
    render(<VideoCard {...defaultProps} />);
    
    const card = screen.getByTitle('Test Video Title').closest('div');
    expect(card).toHaveClass('w-full');
  });

  it('has proper iframe dimensions', () => {
    render(<VideoCard {...defaultProps} />);
    
    const iframe = screen.getByTitle('Test Video Title');
    expect(iframe).toHaveClass('w-full', 'h-full');
  });

  it('has proper video permissions', () => {
    render(<VideoCard {...defaultProps} />);
    
    const iframe = screen.getByTitle('Test Video Title');
    expect(iframe).toHaveAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture');
  });
});
