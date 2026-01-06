# Theme Testing Documentation

This document provides comprehensive guidance for testing the theme system in the Chalk & Duster application.

## Overview

The theme testing setup includes:

- **Validation utilities** for type-safe theme configuration
- **Testing helpers** for common theme operations
- **Unit tests** for individual theme components
- **Integration tests** for theme behavior across the application
- **Visual regression tests** for UI consistency

## Testing Structure

```
src/
├── utils/
│   ├── themeValidation.ts          # Theme validation utilities
│   ├── themeTestUtils.ts          # Testing helpers and mocks
│   └── __tests__/
│       └── themeValidation.test.ts # Validation tests
├── components/
│   └── __tests__/
│       └── ThemeProvider.test.tsx # Provider component tests
└── __tests__/
    ├── theme.integration.test.tsx  # Integration tests
    └── theme.visual.test.tsx       # Visual regression tests
```

## Theme Validation

### Using ThemeValidator

The `ThemeValidator` class provides comprehensive validation for theme configurations:

```typescript
import { ThemeValidator } from '../utils/themeValidation';

// Validate a complete theme config
const result = ThemeValidator.validateThemeConfig(themeConfig);
if (!result.isValid) {
  console.error('Theme validation errors:', result.errors);
}

// Validate specific aspects
const isHexColor = ThemeValidator.isValidHexColor('#3b82f6');
const isCSSValue = ThemeValidator.isValidCSSValue('1rem');

// Generate validation report
const report = createThemeValidationReport(themeConfig);
console.log(report);
```

### Validation Rules

- **Colors**: Must be valid hex colors (#ffffff, #fff)
- **Spacing**: Must be valid CSS values with logical progression
- **Typography**: Font families must be non-empty arrays, font sizes must be [fontSize, lineHeight]
- **Breakpoints**: Must be valid CSS values with logical progression
- **Shadows**: Must be valid CSS values

## Testing Utilities

### renderWithTheme

Custom render function that wraps components in ThemeProvider:

```typescript
import { renderWithTheme } from '../utils/themeTestUtils';

const { container } = renderWithTheme(
  <MyComponent />,
  { theme: 'dark', storageKey: 'test-theme' }
);
```

### Mock Utilities

```typescript
import { 
  createMockLocalStorage, 
  mockDOMEnvironment,
  cleanupThemeTest 
} from '../utils/themeTestUtils';

// Mock localStorage
const mockStorage = createMockLocalStorage();
Object.defineProperty(window, 'localStorage', { value: mockStorage });

// Mock DOM APIs
mockDOMEnvironment();

// Clean up after tests
afterEach(() => {
  cleanupThemeTest();
});
```

### Test Data Generators

```typescript
import { 
  mockThemes, 
  generateRandomThemeConfig,
  generateThemeVariations 
} from '../utils/themeTestUtils';

// Use predefined mock themes
const { light, dark } = mockThemes;

// Generate random theme for testing
const randomTheme = generateRandomThemeConfig();

// Generate theme variations
const variations = generateThemeVariations();
```

## Test Categories

### 1. Unit Tests

Focus on testing individual functions and components in isolation:

```typescript
describe('ThemeValidator', () => {
  it('should validate hex colors', () => {
    expect(ThemeValidator.isValidHexColor('#ffffff')).toBe(true);
    expect(ThemeValidator.isValidHexColor('invalid')).toBe(false);
  });
});
```

### 2. Component Tests

Test React components that use themes:

```typescript
describe('ThemeProvider', () => {
  it('should provide theme context', () => {
    renderWithTheme(<TestComponent />, { theme: 'dark' });
    expect(screen.getByTestId('current-theme')).toHaveTextContent('dark');
  });
});
```

### 3. Integration Tests

Test theme behavior across multiple components:

```typescript
describe('Theme Integration', () => {
  it('should switch themes dynamically', async () => {
    renderWithTheme(<ThemeToggleComponent />, { theme: 'light' });
    
    fireEvent.click(screen.getByTestId('toggle-theme'));
    
    await waitFor(() => {
      expect(screen.getByTestId('current-theme')).toHaveTextContent('dark');
    });
  });
});
```

### 4. Visual Regression Tests

Test visual appearance and consistency:

```typescript
describe('Visual Tests', () => {
  it('should render card with correct theme styles', () => {
    renderWithTheme(<ThemedCard />, { theme: 'light' });
    
    const card = screen.getByTestId('themed-card');
    expect(card).toHaveStyle('background-color: #ffffff');
    expect(card).toHaveStyle('color: #000000');
  });
});
```

## Testing Scenarios

### Theme Switching

```typescript
it('should toggle theme and persist choice', () => {
  const mockStorage = createMockLocalStorage();
  
  renderWithTheme(<ThemeToggle />, { theme: 'light' });
  
  fireEvent.click(screen.getByTestId('toggle-theme'));
  
  expect(mockStorage.setItem).toHaveBeenCalledWith('chalkandduster-theme', 'dark');
  expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
});
```

### Custom Themes

```typescript
it('should apply custom theme updates', () => {
  const customTheme = {
    colors: {
      light: { primary: '#ff0000', /* ... */ },
      dark: { primary: '#00ff00', /* ... */ }
    }
  };
  
  renderWithTheme(<ThemeCustomizer />, { theme: 'light' });
  
  fireEvent.click(screen.getByTestId('apply-custom-theme'));
  
  // Verify custom theme is applied
});
```

### Error Handling

```typescript
it('should handle invalid themes gracefully', () => {
  const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
  
  expect(() => {
    ThemeValidator.validateThemeConfig(invalidConfig);
  }).not.toThrow();
  
  consoleError.mockRestore();
});
```

### Performance

```typescript
it('should handle rapid theme changes', () => {
  const startTime = performance.now();
  
  renderWithTheme(<ThemeToggle />, { theme: 'light' });
  
  // Rapidly toggle theme
  for (let i = 0; i < 100; i++) {
    fireEvent.click(screen.getByTestId('toggle-theme'));
  }
  
  const endTime = performance.now();
  expect(endTime - startTime).toBeLessThan(1000); // Should complete within 1s
});
```

## Accessibility Testing

### Contrast Ratios

```typescript
it('should maintain sufficient contrast', () => {
  const foreground = '#000000';
  const background = '#ffffff';
  
  // Use contrast calculation utility
  const contrast = calculateContrastRatio(foreground, background);
  expect(contrast).toBeGreaterThanOrEqual(4.5); // WCAG AA standard
});
```

### Focus Indicators

```typescript
it('should maintain focus visibility', () => {
  renderWithTheme(<FocusableButton />, { theme: 'light' });
  
  const button = screen.getByTestId('focusable-button');
  button.focus();
  
  expect(button).toHaveFocus();
  // Check that focus styles are visible
});
```

## Running Tests

### All Theme Tests

```bash
npm test -- theme
```

### Specific Test Files

```bash
npm test themeValidation.test.ts
npm test ThemeProvider.test.tsx
npm test theme.integration.test.tsx
npm test theme.visual.test.tsx
```

### With Coverage

```bash
npm run test:coverage -- --testPathPattern=theme
```

## Best Practices

### 1. Test Structure

- Group related tests in `describe` blocks
- Use descriptive test names
- Test both positive and negative scenarios
- Clean up after each test

### 2. Mock Management

- Use consistent mock setup
- Clean up mocks between tests
- Mock external dependencies (localStorage, matchMedia)

### 3. Assertions

- Test both state changes and DOM updates
- Verify theme persistence
- Check accessibility attributes
- Validate performance characteristics

### 4. Test Data

- Use predefined mock themes for consistency
- Generate random themes for edge case testing
- Test invalid configurations for error handling

## Common Issues and Solutions

### Issue: Tests fail due to missing CSS variables

**Solution**: Mock CSS custom properties or test the DOM attributes instead:

```typescript
// Instead of testing CSS variables directly
expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
```

### Issue: localStorage not available in test environment

**Solution**: Use the mock utility:

```typescript
const mockStorage = createMockLocalStorage();
Object.defineProperty(window, 'localStorage', { value: mockStorage });
```

### Issue: Theme transitions cause test flakiness

**Solution**: Wait for transitions or disable them in tests:

```typescript
await waitForThemeTransition();
// or
act(() => {
  fireEvent.click(toggleButton);
});
```

## Continuous Integration

### GitHub Actions

```yaml
- name: Run Theme Tests
  run: |
    npm run test:ci -- --testPathPattern=theme
    npm run test:coverage -- --testPathPattern=theme
```

### Visual Regression

For visual regression testing, consider integrating with tools like:

- **Percy**: Visual testing and review
- **Chromatic**: Component visual testing
- **Storybook**: Component documentation and testing

## Contributing

When adding new theme features:

1. **Add validation rules** to `ThemeValidator`
2. **Create test utilities** if needed
3. **Write comprehensive tests** covering all scenarios
4. **Update documentation** with new testing patterns
5. **Verify accessibility** compliance

## Resources

- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [React Testing Library](https://testing-library.com/docs/react-testing-library/intro)
- [WCAG Accessibility Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)
- [CSS Custom Properties](https://developer.mozilla.org/en-US/docs/Web/CSS/Using_CSS_custom_properties)
