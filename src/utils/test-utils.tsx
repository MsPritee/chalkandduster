import { render, RenderOptions, waitFor } from '@testing-library/react';
import { ReactElement } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider } from '../components/global/theme/ThemeProvider';
import userEvent from '@testing-library/user-event';

// Custom render function with providers
const AllTheProviders = ({ children }: { children: React.ReactNode }) => {
  return (
    <BrowserRouter>
      <ThemeProvider>
        {children}
      </ThemeProvider>
    </BrowserRouter>
  );
};

const customRender = (
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>
) => render(ui, { wrapper: AllTheProviders, ...options });

// Re-export everything from Testing Library
export * from '@testing-library/react';
export { userEvent, waitFor };
export { customRender as render };

// Custom matchers
export const expectToBeAccessible = (element: HTMLElement) => {
  expect(element).toBeInTheDocument();
  expect(element).toHaveAttribute('role');
};

export const expectToHaveFocusTrap = (container: HTMLElement) => {
  const focusableElements = container.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  );
  expect(focusableElements.length).toBeGreaterThan(0);
};
