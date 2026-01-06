import { render, screen, userEvent } from '../utils/test-utils';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import App from '../App';

// Mock the lazy loaded components
vi.mock('../pages/AdminDashboard', () => ({
  default: () => <div data-testid="admin-dashboard">Admin Dashboard</div>,
}));

vi.mock('../pages/TeacherDashboard', () => ({
  default: () => <div data-testid="teacher-dashboard">Teacher Dashboard</div>,
}));

vi.mock('../pages/StudentDashboard', () => ({
  default: () => <div data-testid="student-dashboard">Student Dashboard</div>,
}));

describe('App Integration Tests', () => {
  const user = userEvent.setup();

  it('renders home page by default', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    );
    
    expect(screen.getByText(/learn mathematics/i)).toBeInTheDocument();
    expect(screen.getByText(/chalk and duster/i)).toBeInTheDocument();
  });

  it('navigates to about page', async () => {
    render(
      <MemoryRouter initialEntries={['/about']}>
        <App />
      </MemoryRouter>
    );
    
    expect(screen.getByText(/about/i)).toBeInTheDocument();
  });

  it('navigates to notes page', async () => {
    render(
      <MemoryRouter initialEntries={['/notes']}>
        <App />
      </MemoryRouter>
    );
    
    expect(screen.getByText(/notes/i)).toBeInTheDocument();
  });

  it('navigates to quiz page', async () => {
    render(
      <MemoryRouter initialEntries={['/quiz']}>
        <App />
      </MemoryRouter>
    );
    
    expect(screen.getByText(/quiz/i)).toBeInTheDocument();
  });

  it('navigates to contact page', async () => {
    render(
      <MemoryRouter initialEntries={['/contact']}>
        <App />
      </MemoryRouter>
    );
    
    expect(screen.getByText(/contact/i)).toBeInTheDocument();
  });

  it('renders admin login page', () => {
    render(
      <MemoryRouter initialEntries={['/admin/login']}>
        <App />
      </MemoryRouter>
    );
    
    expect(screen.getByText(/admin login/i)).toBeInTheDocument();
  });

  it('renders teacher login page', () => {
    render(
      <MemoryRouter initialEntries={['/teacher/login']}>
        <App />
      </MemoryRouter>
    );
    
    expect(screen.getByText(/teacher login/i)).toBeInTheDocument();
  });

  it('renders student login page', () => {
    render(
      <MemoryRouter initialEntries={['/student/login']}>
        <App />
      </MemoryRouter>
    );
    
    expect(screen.getByText(/student login/i)).toBeInTheDocument();
  });

  it('has skip links for accessibility', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    );
    
    const skipLinks = screen.getAllByText(/skip to/i);
    expect(skipLinks.length).toBeGreaterThan(0);
  });

  it('has keyboard shortcuts help button', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    );
    
    const helpButton = screen.getByRole('button', { name: /show keyboard shortcuts/i });
    expect(helpButton).toBeInTheDocument();
  });

  it('opens keyboard shortcuts help when clicked', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    );
    
    const helpButton = screen.getByRole('button', { name: /show keyboard shortcuts/i });
    await user.click(helpButton);
    
    expect(screen.getByText(/keyboard shortcuts/i)).toBeInTheDocument();
    expect(screen.getByText(/navigate to home/i)).toBeInTheDocument();
  });

  it('closes keyboard shortcuts help when close button clicked', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    );
    
    const helpButton = screen.getByRole('button', { name: /show keyboard shortcuts/i });
    await user.click(helpButton);
    
    const closeButton = screen.getByRole('button', { name: /close keyboard shortcuts/i });
    await user.click(closeButton);
    
    expect(screen.queryByText(/keyboard shortcuts/i)).not.toBeInTheDocument();
  });
});
