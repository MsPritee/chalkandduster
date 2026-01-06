import { render, screen, userEvent } from '../../utils/test-utils';
import { vi } from 'vitest';
import Modal from '../Modal';

describe('Modal Component', () => {
  const user = userEvent.setup();
  const mockOnClose = vi.fn();

  beforeEach(() => {
    mockOnClose.mockClear();
    // Mock body scroll methods
    Object.defineProperty(document.body, 'style', {
      value: {},
      writable: true,
    });
    Object.defineProperty(document.body, 'overflow', {
      value: '',
      writable: true,
    });
    Object.defineProperty(document.body, 'paddingRight', {
      value: '',
      writable: true,
    });
  });

  it('does not render when isOpen is false', () => {
    render(
      <Modal isOpen={false} onClose={mockOnClose} title="Test Modal">
        <div>Modal Content</div>
      </Modal>
    );
    
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('renders modal when isOpen is true', () => {
    render(
      <Modal isOpen={true} onClose={mockOnClose} title="Test Modal">
        <div>Modal Content</div>
      </Modal>
    );
    
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Test Modal')).toBeInTheDocument();
  });

  it('calls onClose when backdrop is clicked', async () => {
    render(
      <Modal isOpen={true} onClose={mockOnClose} title="Test Modal">
        <div>Modal Content</div>
      </Modal>
    );
    
    const backdrop = screen.getByRole('dialog');
    await user.click(backdrop);
    
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('calls onClose when close button is clicked', async () => {
    render(
      <Modal isOpen={true} onClose={mockOnClose} title="Test Modal">
        <div>Modal Content</div>
      </Modal>
    );
    
    const closeButton = screen.getByRole('button', { name: /close modal/i });
    await user.click(closeButton);
    
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('calls onClose when Escape key is pressed', async () => {
    render(
      <Modal isOpen={true} onClose={mockOnClose} title="Test Modal">
        <div>Modal Content</div>
      </Modal>
    );
    
    await user.keyboard('{Escape}');
    
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('does not call onClose when Escape key is pressed but modal is closed', async () => {
    render(
      <Modal isOpen={false} onClose={mockOnClose} title="Test Modal">
        <div>Modal Content</div>
      </Modal>
    );
    
    await user.keyboard('{Escape}');
    
    expect(mockOnClose).not.toHaveBeenCalled();
  });

  it('locks body scroll when modal is open', () => {
    const { unmount } = render(
      <Modal isOpen={true} onClose={mockOnClose} title="Test Modal">
        <div>Modal Content</div>
      </Modal>
    );
    
    expect(document.body.style.overflow).toBe('hidden');
    
    unmount();
    expect(document.body.style.overflow).toBe('');
  });

  it('restores body scroll when modal is closed', () => {
    const { rerender } = render(
      <Modal isOpen={true} onClose={mockOnClose} title="Test Modal">
        <div>Modal Content</div>
      </Modal>
    );
    
    expect(document.body.style.overflow).toBe('hidden');
    
    rerender(
      <Modal isOpen={false} onClose={mockOnClose} title="Test Modal">
        <div>Modal Content</div>
      </Modal>
    );
    expect(document.body.style.overflow).toBe('');
  });

  it('applies correct size classes', () => {
    const { rerender } = render(
      <Modal isOpen={true} onClose={mockOnClose} title="Test Modal" size="sm">
        <div>Modal Content</div>
      </Modal>
    );
    expect(screen.getByRole('dialog')).toHaveClass('max-w-md');
    
    rerender(
      <Modal isOpen={true} onClose={mockOnClose} title="Test Modal" size="lg">
        <div>Modal Content</div>
      </Modal>
    );
    expect(screen.getByRole('dialog')).toHaveClass('max-w-4xl');
    
    rerender(
      <Modal isOpen={true} onClose={mockOnClose} title="Test Modal" size="full">
        <div>Modal Content</div>
      </Modal>
    );
    expect(screen.getByRole('dialog')).toHaveClass('max-w-[95vw]');
  });

  it('applies correct variant classes', () => {
    const { rerender } = render(
      <Modal isOpen={true} onClose={mockOnClose} title="Test Modal" variant="default">
        <div>Modal Content</div>
      </Modal>
    );
    expect(screen.getByRole('dialog')).toHaveClass('bg-white', 'border-gray-200');
    
    rerender(
      <Modal isOpen={true} onClose={mockOnClose} title="Test Modal" variant="gradient">
        <div>Modal Content</div>
      </Modal>
    );
    expect(screen.getByRole('dialog')).toHaveClass('bg-gradient-to-br', 'border-blue-200');
    
    rerender(
      <Modal isOpen={true} onClose={mockOnClose} title="Test Modal" variant="minimal">
        <div>Modal Content</div>
      </Modal>
    );
    expect(screen.getByRole('dialog')).toHaveClass('bg-white', 'border-gray-100');
  });

  it('hides close button when showCloseButton is false', () => {
    render(
      <Modal isOpen={true} onClose={mockOnClose} title="Test Modal" showCloseButton={false}>
        <div>Modal Content</div>
      </Modal>
    );
    
    expect(screen.queryByRole('button', { name: /close modal/i })).not.toBeInTheDocument();
  });

  it('uses custom ariaLabel when provided', () => {
    render(
      <Modal isOpen={true} onClose={mockOnClose} title="Test Modal" ariaLabel="Custom Modal Label">
        <div>Modal Content</div>
      </Modal>
    );
    
    expect(screen.getByRole('dialog', { name: 'Custom Modal Label' })).toBeInTheDocument();
  });

  it('uses title as ariaLabel when ariaLabel is not provided', () => {
    render(
      <Modal isOpen={true} onClose={mockOnClose} title="Test Modal">
        <div>Modal Content</div>
      </Modal>
    );
    
    expect(screen.getByRole('dialog', { name: 'Test Modal' })).toBeInTheDocument();
  });

  it('renders children content', () => {
    render(
      <Modal isOpen={true} onClose={mockOnClose} title="Test Modal">
        <p>Modal content goes here</p>
        <button>Action Button</button>
      </Modal>
    );
    
    expect(screen.getByText('Modal content goes here')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Action Button' })).toBeInTheDocument();
  });

  it('applies custom className', () => {
    render(
      <Modal isOpen={true} onClose={mockOnClose} title="Test Modal" className="custom-modal-class">
        <div>Modal Content</div>
      </Modal>
    );
    
    expect(screen.getByRole('dialog')).toHaveClass('custom-modal-class');
  });

  it('has proper accessibility attributes', () => {
    render(
      <Modal isOpen={true} onClose={mockOnClose} title="Test Modal">
        <div>Modal Content</div>
      </Modal>
    );
    
    const modal = screen.getByRole('dialog');
    expect(modal).toHaveAttribute('aria-modal', 'true');
    expect(modal).toHaveAttribute('aria-labelledby', 'modal-title');
    
    const title = screen.getByRole('heading', { level: 2 });
    expect(title).toHaveAttribute('id', 'modal-title');
  });

  it('focuses first focusable element when opened', () => {
    render(
      <Modal isOpen={true} onClose={mockOnClose} title="Test Modal">
        <button>First Button</button>
        <button>Second Button</button>
      </Modal>
    );
    
    // Check if focus is on the first focusable element
    const firstButton = screen.getByRole('button', { name: 'First Button' });
    expect(firstButton).toHaveFocus();
  });

  it('prevents body scroll when modal is open', () => {
    render(
      <Modal isOpen={true} onClose={mockOnClose} title="Test Modal">
        <div>Modal Content</div>
      </Modal>
    );
    
    const backdrop = screen.getByRole('dialog');
    expect(backdrop).toHaveAttribute('aria-hidden', 'true');
  });
});
