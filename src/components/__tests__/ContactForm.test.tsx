import { render, screen, userEvent, waitFor } from '../../utils/test-utils';
import { vi } from 'vitest';
import ContactForm from '../ContactForm';

// Mock Firebase
const mockAddDoc = vi.fn();
vi.mock('../../firebase.ts', () => ({
  db: {},
}));

vi.mock('firebase/firestore', () => ({
  collection: vi.fn(),
  addDoc: mockAddDoc,
}));

describe('ContactForm Component', () => {
  const user = userEvent.setup();

  beforeEach(() => {
    mockAddDoc.mockClear();
  });

  it('renders form fields correctly', () => {
    render(<ContactForm />);
    
    expect(screen.getByLabelText(/name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/message/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /send message/i })).toBeInTheDocument();
  });

  it('shows required field indicators', () => {
    render(<ContactForm />);
    
    const requiredIndicators = screen.getAllByText('*', { selector: '[aria-label="required"]' });
    expect(requiredIndicators).toHaveLength(3);
  });

  it('updates form values when user types', async () => {
    render(<ContactForm />);
    
    const nameInput = screen.getByLabelText(/name/i);
    await user.type(nameInput, 'John Doe');
    
    expect(nameInput).toHaveValue('John Doe');
  });

  it('validates required fields', async () => {
    render(<ContactForm />);
    
    const submitButton = screen.getByRole('button', { name: /send message/i });
    await user.click(submitButton);
    
    // HTML5 validation should prevent submission
    expect(mockAddDoc).not.toHaveBeenCalled();
  });

  it('submits form with valid data', async () => {
    mockAddDoc.mockResolvedValue({});
    
    render(<ContactForm />);
    
    await user.type(screen.getByLabelText(/name/i), 'John Doe');
    await user.type(screen.getByLabelText(/email/i), 'john@example.com');
    await user.type(screen.getByLabelText(/message/i), 'Test message');
    
    await user.click(screen.getByRole('button', { name: /send message/i }));
    
    expect(mockAddDoc).toHaveBeenCalledWith(
      expect.any(Object),
      expect.objectContaining({
        name: 'John Doe',
        email: 'john@example.com',
        message: 'Test message',
      })
    );
  });

  it('shows success message on successful submission', async () => {
    mockAddDoc.mockResolvedValue({});
    
    render(<ContactForm />);
    
    await user.type(screen.getByLabelText(/name/i), 'John Doe');
    await user.type(screen.getByLabelText(/email/i), 'john@example.com');
    await user.type(screen.getByLabelText(/message/i), 'Test message');
    
    await user.click(screen.getByRole('button', { name: /send message/i }));
    
    await waitFor(() => {
      expect(screen.getByText(/message sent successfully/i)).toBeInTheDocument();
    });
  });

  it('shows error message on failed submission', async () => {
    mockAddDoc.mockRejectedValue(new Error('Submission failed'));
    
    render(<ContactForm />);
    
    await user.type(screen.getByLabelText(/name/i), 'John Doe');
    await user.type(screen.getByLabelText(/email/i), 'john@example.com');
    await user.type(screen.getByLabelText(/message/i), 'Test message');
    
    await user.click(screen.getByRole('button', { name: /send message/i }));
    
    await waitFor(() => {
      expect(screen.getByText(/failed to send message/i)).toBeInTheDocument();
    });
  });

  it('disables submit button during submission', async () => {
    mockAddDoc.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)));
    
    render(<ContactForm />);
    
    await user.type(screen.getByLabelText(/name/i), 'John Doe');
    await user.type(screen.getByLabelText(/email/i), 'john@example.com');
    await user.type(screen.getByLabelText(/message/i), 'Test message');
    
    const submitButton = screen.getByRole('button', { name: /send message/i });
    await user.click(submitButton);
    
    expect(submitButton).toBeDisabled();
    expect(submitButton).toHaveAttribute('aria-busy', 'true');
  });

  it('resets form after successful submission', async () => {
    mockAddDoc.mockResolvedValue({});
    
    render(<ContactForm />);
    
    await user.type(screen.getByLabelText(/name/i), 'John Doe');
    await user.type(screen.getByLabelText(/email/i), 'john@example.com');
    await user.type(screen.getByLabelText(/message/i), 'Test message');
    
    await user.click(screen.getByRole('button', { name: /send message/i }));
    
    await waitFor(() => {
      expect(screen.getByLabelText(/name/i)).toHaveValue('');
      expect(screen.getByLabelText(/email/i)).toHaveValue('');
      expect(screen.getByLabelText(/message/i)).toHaveValue('');
    });
  });
});
