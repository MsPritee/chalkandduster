# Design System Components

This directory contains standardized, reusable components built on our design tokens system.

## Design Tokens

Design tokens are centralized in:
- **CSS Variables**: `src/styles/design-tokens.css`
- **TypeScript Constants**: `src/constants/designTokens.ts`

### Usage

```typescript
import { Typography, Spacing, Radius, Shadows } from '../constants/designTokens';

// Use in inline styles or calculations
const style = {
  fontSize: Typography.fontSize.lg,
  padding: Spacing[4],
  borderRadius: Radius.xl,
  boxShadow: Shadows.lg,
};
```

## Button Component

Standardized button with multiple variants and sizes.

### Props

- `variant`: `'primary' | 'secondary' | 'ghost' | 'destructive' | 'outline'`
- `size`: `'sm' | 'md' | 'lg'`
- `icon`: Lucide icon component (optional)
- `iconPosition`: `'left' | 'right'` (default: 'left')
- `fullWidth`: boolean (default: false)
- `isLoading`: boolean (default: false)
- Standard button HTML attributes

### Examples

```tsx
import Button from '../components/Button';
import { Plus, Trash2 } from 'lucide-react';

// Primary button with icon
<Button
  variant="primary"
  size="md"
  icon={Plus}
  iconPosition="left"
  onClick={handleCreate}
>
  Create Item
</Button>

// Destructive button
<Button
  variant="destructive"
  size="sm"
  icon={Trash2}
  onClick={handleDelete}
>
  Delete
</Button>

// Full width button
<Button
  variant="primary"
  size="lg"
  fullWidth
  isLoading={isSubmitting}
>
  Submit
</Button>
```

## Card Component

Standardized card with consistent shadows, borders, and padding.

### Props

- `variant`: `'default' | 'elevated' | 'outlined' | 'gradient'`
- `padding`: `'sm' | 'md' | 'lg' | 'xl'`
- `hover`: boolean - enables hover effects (default: false)
- `onClick`: function - makes card clickable (optional)
- `className`: string - additional classes

### Examples

```tsx
import Card from '../components/Card';

// Basic card
<Card variant="default" padding="md">
  <h3>Card Title</h3>
  <p>Card content</p>
</Card>

// Gradient card with hover
<Card variant="gradient" padding="lg" hover>
  <h3>Interactive Card</h3>
  <p>Hover to see effect</p>
</Card>

// Clickable card
<Card
  variant="elevated"
  padding="md"
  hover
  onClick={handleClick}
>
  <h3>Clickable Card</h3>
</Card>
```

## Migration Guide

### Replacing Custom Buttons

**Before:**
```tsx
<button className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white px-6 py-3 rounded-xl font-semibold hover:from-indigo-600 hover:to-purple-600 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 flex items-center gap-2">
  <Plus className="h-5 w-5" />
  Create
</button>
```

**After:**
```tsx
<Button variant="primary" size="md" icon={Plus} iconPosition="left">
  Create
</Button>
```

### Replacing Custom Cards

**Before:**
```tsx
<div className="bg-gradient-to-br from-white via-blue-50 to-indigo-50 rounded-2xl shadow-xl p-6 border border-indigo-100 hover:shadow-2xl hover:transform hover:scale-[1.02] transition-all duration-300">
  Content
</div>
```

**After:**
```tsx
<Card variant="gradient" padding="md" hover className="bg-gradient-to-br from-white via-blue-50 to-indigo-50 border-indigo-100">
  Content
</Card>
```

## Benefits

1. **Consistency**: All buttons and cards follow the same design system
2. **Maintainability**: Update styles in one place, affects all components
3. **Accessibility**: Built-in focus states and ARIA attributes
4. **Type Safety**: TypeScript ensures correct prop usage
5. **Responsive**: Built-in responsive sizing and spacing


