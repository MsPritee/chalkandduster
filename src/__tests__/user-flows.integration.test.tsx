import { render, screen, userEvent, waitFor } from '../utils/test-utils';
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

// Mock quiz data
vi.mock('../data/quizData', () => ({
  default: {
    python: [
      {
        questionText: 'What is Python?',
        options: ['Language', 'Snake', 'Framework', 'Library'],
        correctAnswerIndex: 0,
        level: 'Easy'
      }
    ]
  }
}));

// Mock topic details
vi.mock('../data/topicDetails', () => ({
  default: {
    python: {
      title: 'Python Programming',
      description: 'Learn Python programming',
      videos: []
    }
  }
}));

describe('User Flow Integration Tests', () => {
  const user = userEvent.setup();

  describe('Home Page Navigation Flow', () => {
    it('should navigate from home to about and back', async () => {
      render(
        <MemoryRouter initialEntries={['/']}>
          <App />
        </MemoryRouter>
      );

      // Verify home page content
      expect(screen.getByText(/learn mathematics/i)).toBeInTheDocument();
      
      // Navigate to about page
      const aboutLink = screen.getByRole('link', { name: /navigate to about page/i });
      await user.click(aboutLink);
      
      // Verify about page content
      await waitFor(() => {
        expect(screen.getByText(/about/i)).toBeInTheDocument();
      });
    });

    it('should navigate from home to notes', async () => {
      render(
        <MemoryRouter initialEntries={['/']}>
          <App />
        </MemoryRouter>
      );

      const notesLink = screen.getByRole('link', { name: /navigate to notes page/i });
      await user.click(notesLink);
      
      await waitFor(() => {
        expect(screen.getByText(/notes/i)).toBeInTheDocument();
      });
    });

    it('should navigate from home to quiz', async () => {
      render(
        <MemoryRouter initialEntries={['/']}>
          <App />
        </MemoryRouter>
      );

      const quizLink = screen.getByRole('link', { name: /navigate to quiz page/i });
      await user.click(quizLink);
      
      await waitFor(() => {
        expect(screen.getByText(/quiz/i)).toBeInTheDocument();
      });
    });

    it('should navigate from home to contact', async () => {
      render(
        <MemoryRouter initialEntries={['/']}>
          <App />
        </MemoryRouter>
      );

      const contactLink = screen.getByRole('link', { name: /navigate to contact page/i });
      await user.click(contactLink);
      
      await waitFor(() => {
        expect(screen.getByText(/contact/i)).toBeInTheDocument();
      });
    });
  });

  describe('Quiz User Flow', () => {
    it('should complete quiz flow from selection to results', async () => {
      render(
        <MemoryRouter initialEntries={['/quiz']}>
          <App />
        </MemoryRouter>
      );

      // Select quiz topic
      await waitFor(() => {
        expect(screen.getByText(/python/i)).toBeInTheDocument();
      });
      
      const pythonQuiz = screen.getByText(/python/i);
      await user.click(pythonQuiz);

      // Start quiz
      await waitFor(() => {
        expect(screen.getByText(/what is python/i)).toBeInTheDocument();
      });

      // Answer question
      const answerOption = screen.getByText('Language');
      await user.click(answerOption);

      // Submit quiz
      const submitButton = screen.getByRole('button', { name: /submit/i });
      await user.click(submitButton);

      // View results
      await waitFor(() => {
        expect(screen.getByText(/quiz completed/i)).toBeInTheDocument();
      });
    });
  });

  describe('Login Flow', () => {
    it('should navigate to admin login', async () => {
      render(
        <MemoryRouter initialEntries={['/admin/login']}>
          <App />
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByText(/admin login/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
      });
    });

    it('should navigate to teacher login', async () => {
      render(
        <MemoryRouter initialEntries={['/teacher/login']}>
          <App />
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByText(/teacher login/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
      });
    });

    it('should navigate to student login', async () => {
      render(
        <MemoryRouter initialEntries={['/student/login']}>
          <App />
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByText(/student login/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
      });
    });
  });

  describe('Accessibility Flow', () => {
    it('should support keyboard navigation', async () => {
      render(
        <MemoryRouter initialEntries={['/']}>
          <App />
        </MemoryRouter>
      );

      // Tab through navigation
      await user.tab();
      expect(screen.getByRole('link', { name: /navigate to home page/i })).toHaveFocus();

      await user.tab();
      expect(screen.getByRole('link', { name: /navigate to about page/i })).toHaveFocus();

      await user.tab();
      expect(screen.getByRole('link', { name: /navigate to notes page/i })).toHaveFocus();
    });

    it('should support skip links', async () => {
      render(
        <MemoryRouter initialEntries={['/']}>
          <App />
        </MemoryRouter>
      );

      const skipLinks = screen.getAllByText(/skip to/i);
      expect(skipLinks.length).toBeGreaterThan(0);

      // Focus skip link and activate
      const skipToMain = screen.getByText(/skip to main content/i);
      skipToMain.focus();
      await user.keyboard('{Enter}');

      // Should focus main content
      const mainContent = document.getElementById('main-content');
      expect(mainContent).toHaveFocus();
    });

    it('should support keyboard shortcuts', async () => {
      render(
        <MemoryRouter initialEntries={['/']}>
          <App />
        </MemoryRouter>
      );

      // Open keyboard shortcuts help
      const helpButton = screen.getByRole('button', { name: /show keyboard shortcuts/i });
      await user.click(helpButton);

      // Verify shortcuts modal is open
      await waitFor(() => {
        expect(screen.getByText(/keyboard shortcuts/i)).toBeInTheDocument();
        expect(screen.getByText(/navigate to home/i)).toBeInTheDocument();
      });

      // Close modal with Escape
      await user.keyboard('{Escape}');

      await waitFor(() => {
        expect(screen.queryByText(/keyboard shortcuts/i)).not.toBeInTheDocument();
      });
    });
  });

  describe('Responsive Design Flow', () => {
    it('should adapt to mobile viewport', async () => {
      // Mock mobile viewport
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 375,
      });

      render(
        <MemoryRouter initialEntries={['/']}>
          <App />
        </MemoryRouter>
      );

      // Should show mobile menu button
      expect(screen.getByRole('button', { name: /open mobile menu/i })).toBeInTheDocument();
      
      // Should not show desktop navigation
      expect(screen.queryByRole('navigation', { name: /main navigation/i })).not.toBeInTheDocument();
    });

    it('should adapt to desktop viewport', async () => {
      // Mock desktop viewport
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 1200,
      });

      render(
        <MemoryRouter initialEntries={['/']}>
          <App />
        </MemoryRouter>
      );

      // Should show desktop navigation
      expect(screen.getByRole('navigation', { name: /main navigation/i })).toBeInTheDocument();
      
      // Should not show mobile menu button
      expect(screen.queryByRole('button', { name: /open mobile menu/i })).not.toBeInTheDocument();
    });
  });

  describe('Error Handling Flow', () => {
    it('should handle navigation to non-existent routes', async () => {
      render(
        <MemoryRouter initialEntries={['/non-existent-route']}>
          <App />
        </MemoryRouter>
      );

      // Should fallback to home page or show 404
      await waitFor(() => {
        expect(screen.getByText(/learn mathematics/i)).toBeInTheDocument();
      });
    });
  });

  describe('Form Interaction Flow', () => {
    it('should handle contact form submission', async () => {
      render(
        <MemoryRouter initialEntries={['/contact']}>
          <App />
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByLabelText(/name/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/message/i)).toBeInTheDocument();
      });

      // Fill form
      await user.type(screen.getByLabelText(/name/i), 'John Doe');
      await user.type(screen.getByLabelText(/email/i), 'john@example.com');
      await user.type(screen.getByLabelText(/message/i), 'Test message');

      // Submit form
      const submitButton = screen.getByRole('button', { name: /send message/i });
      await user.click(submitButton);

      // Should show success message (mocked)
      await waitFor(() => {
        expect(screen.getByText(/message sent successfully/i)).toBeInTheDocument();
      });
    });
  });
});
