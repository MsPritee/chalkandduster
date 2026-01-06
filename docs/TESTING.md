# 🧪 Testing Infrastructure Documentation

## Overview
This project now has a comprehensive testing infrastructure using Jest, React Testing Library, and TypeScript.

## 📦 Dependencies Installed

### Testing Libraries
- **jest**: Test runner
- **@testing-library/react**: React component testing utilities
- **@testing-library/jest-dom**: Custom Jest matchers for DOM assertions
- **@testing-library/user-event**: User interaction simulation
- **ts-jest**: TypeScript support for Jest

### Configuration
- **jest.config.cjs**: Jest configuration file
- **babel-jest**: Babel integration for JSX support
- **@babel/preset-env**: Modern JavaScript support
- **@babel/preset-react**: React JSX support

## 🚀 Available Scripts

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage report
npm run test:coverage

# Run tests for CI (no watch, coverage enabled)
npm run test:ci
```

## 📁 Test Structure

```
src/
├── __tests__/
│   └── App.integration.test.tsx    # Integration tests
├── components/
│   └── __tests__/
│       ├── Button.test.tsx         # Component tests
│       └── ContactForm.test.tsx    # Form tests
├── utils/
│   └── test-utils.tsx              # Custom test utilities
└── setupTests.ts                   # Global test setup
```

## 🛠️ Test Utilities

### Custom Render Function
```typescript
import { render, screen, userEvent } from '../utils/test-utils';

// Automatically wraps components with providers
render(<MyComponent />);
```

### Custom Matchers
```typescript
import { expectToBeAccessible, expectToHaveFocusTrap } from '../utils/test-utils';

// Test accessibility
expectToBeAccessible(element);

// Test focus trapping
expectToHaveFocusTrap(container);
```

## 📋 Test Types

### 1. Unit Tests
- Test individual components in isolation
- Mock external dependencies
- Focus on component behavior and props

### 2. Integration Tests
- Test component interactions
- Test routing and navigation
- Test user flows

### 3. Accessibility Tests
- Test ARIA attributes
- Test keyboard navigation
- Test screen reader compatibility

## 🎯 Best Practices

### 1. Test Structure
```typescript
describe('Component Name', () => {
  const user = userEvent.setup();

  it('should render correctly', () => {
    // Arrange
    render(<Component />);
    
    // Assert
    expect(screen.getByRole('button')).toBeInTheDocument();
  });

  it('should handle user interactions', async () => {
    // Arrange
    render(<Component />);
    
    // Act
    await user.click(screen.getByRole('button'));
    
    // Assert
    expect(mockFunction).toHaveBeenCalled();
  });
});
```

### 2. Testing Guidelines
- **Test user behavior, not implementation details**
- **Use semantic queries (getByRole, getByLabelText)**
- **Mock external dependencies**
- **Test accessibility features**
- **Keep tests focused and simple**

### 3. Mock Strategy
```typescript
// Mock Firebase
jest.mock('../firebase.ts', () => ({
  db: {},
  auth: {
    currentUser: null,
  },
}));

// Mock React Router
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
```

## 📊 Coverage Configuration

Current coverage thresholds:
- **Branches**: 70%
- **Functions**: 70%
- **Lines**: 70%
- **Statements**: 70%

Coverage reports are generated in `coverage/` directory.

## 🔧 Configuration Details

### Jest Configuration (jest.config.cjs)
- **Environment**: jsdom
- **Transform**: TypeScript + JSX support
- **Module Mapping**: CSS and asset mocking
- **Setup Files**: Global test setup

### Test Setup (setupTests.ts)
- **DOM Mocks**: IntersectionObserver, ResizeObserver
- **Browser APIs**: matchMedia, scrollTo, localStorage
- **External Libraries**: Firebase, EmailJS, React Router

## 🚦 Running Tests

### Development
```bash
# Watch mode for development
npm run test:watch

# Specific test file
npm test -- --testPathPatterns=Button.test.tsx

# Coverage for specific file
npm run test:coverage -- --testPathPatterns=Button.test.tsx
```

### CI/CD
```bash
# Full test suite with coverage
npm run test:ci
```

## 📝 Writing New Tests

### 1. Component Test Template
```typescript
import { render, screen, userEvent } from '../../utils/test-utils';
import Component from '../Component';

describe('Component', () => {
  const user = userEvent.setup();

  it('renders with default props', () => {
    render(<Component />);
    expect(screen.getByText(/expected text/i)).toBeInTheDocument();
  });

  it('handles user interactions', async () => {
    render(<Component />);
    await user.click(screen.getByRole('button'));
    // Assert expected behavior
  });
});
```

### 2. Integration Test Template
```typescript
import { render, screen, userEvent } from '../utils/test-utils';
import { MemoryRouter } from 'react-router-dom';
import App from '../App';

describe('App Integration', () => {
  const user = userEvent.setup();

  it('navigates correctly', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    );
    
    // Test navigation and user flows
  });
});
```

## 🎯 Next Steps

1. **Add more component tests** for remaining components
2. **Add integration tests** for user flows
3. **Add E2E tests** with Cypress or Playwright
4. **Set up CI/CD** with automated testing
5. **Monitor coverage** and improve test quality

## 🐛 Troubleshooting

### Common Issues
1. **Jest configuration errors**: Check jest.config.cjs
2. **TypeScript errors**: Verify tsconfig.json settings
3. **Import errors**: Check module mapping in Jest config
4. **Mock errors**: Verify mock implementations

### Debug Commands
```bash
# Debug specific test
npm test -- --testPathPatterns=Component.test.tsx --verbose

# Debug with Node inspector
node --inspect-brk node_modules/.bin/jest --runInBand
```

This testing infrastructure provides a solid foundation for maintaining code quality and preventing regressions!
