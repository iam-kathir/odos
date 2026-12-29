---
name: frontend-design-systems
description: Comprehensive architecture and implementation patterns for production-grade, accessible design systems and component libraries. Covers headless primitives (Radix UI, React Aria, shadcn/ui patterns), CSS design token architecture, robust form management with schema validation (Zod/React Hook Form), complete UI micro-states (skeletons, error boundaries, empty states, toasts), and compound component composition.
---

# Frontend Design Systems & Component Architecture

This skill provides production standards for building durable, accessible, and scalable component systems across web applications.

---

## 1. Design Token Architecture

All visual attributes must be anchored to semantic CSS custom properties rather than hardcoded magic values:

```css
:root {
  /* Primitive Palette */
  --color-slate-900: #0f172a;
  --color-slate-500: #64748b;
  --color-blue-600: #2563eb;
  
  /* Semantic Tokens */
  --surface-base: #ffffff;
  --surface-subtle: #f8fafc;
  --surface-card: #ffffff;
  --border-subtle: #e2e8f0;
  --border-focus: #3b82f6;
  
  --text-main: var(--color-slate-900);
  --text-muted: var(--color-slate-500);
  
  /* Spacing & Radii Scales */
  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-4: 1rem;
  --space-6: 1.5rem;
  --radius-sm: 0.375rem;
  --radius-md: 0.5rem;
  --radius-lg: 0.75rem;
  --radius-full: 9999px;
  
  /* Elevation Shadows */
  --shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);
  --shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1);
  --shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.1);
}

[data-theme='dark'] {
  --surface-base: #090d16;
  --surface-subtle: #131926;
  --surface-card: #182032;
  --border-subtle: #242f48;
  --text-main: #f1f5f9;
  --text-muted: #94a3b8;
}
```

---

## 2. Accessible Headless Component Composition

Prioritize unstyled, accessible primitives (Radix UI, React Aria, or Headless UI) to guarantee full keyboard and screen-reader accessibility:

### Compound Component Example: Accessible Modal Dialog
```tsx
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';

export const Modal = ({ trigger, title, description, children, open, onOpenChange }) => (
  <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
    <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger>
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="dialog-overlay" />
      <DialogPrimitive.Content className="dialog-content">
        <DialogPrimitive.Title className="dialog-title">{title}</DialogPrimitive.Title>
        {description && (
          <DialogPrimitive.Description className="dialog-desc">
            {description}
          </DialogPrimitive.Description>
        )}
        <div className="dialog-body">{children}</div>
        <DialogPrimitive.Close className="dialog-close" aria-label="Close">
          <X size={18} />
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  </DialogPrimitive.Root>
);
```

---

## 3. UI Micro-States Standard

Never render raw data containers without handling all 5 fundamental states:

1. **Loading State**: Content-shaped skeleton loaders (`aria-busy="true"`), never generic full-screen spinners.
2. **Empty State**: Clear contextual illustration or icon, explanatory heading, and primary CTA to create the first record.
3. **Error State**: Non-destructive error boundary with retry action button and plain error explanation.
4. **Active / Data State**: The actual rendered interface with optimistic UI updates on user actions.
5. **Disabled / Read-Only State**: Visual dimming, distinct cursor (`cursor: not-allowed`), and `aria-disabled="true"`.

---

## 4. Robust Form Architecture & Schema Validation

Always pair forms with typed schema validation (Zod) to prevent silent payload failures:

```tsx
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const profileSchema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters'),
  email: z.string().email('Please enter a valid email address'),
  role: z.enum(['admin', 'member', 'viewer']),
});

export const ProfileForm = ({ onSubmit }) => {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(profileSchema),
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="form-stack">
      <div className="form-field">
        <label htmlFor="username">Username</label>
        <input id="username" {...register('username')} aria-invalid={!!errors.username} />
        {errors.username && <p role="alert" className="field-error">{errors.username.message}</p>}
      </div>

      <button type="submit" disabled={isSubmitting} className="btn-primary">
        {isSubmitting ? 'Saving...' : 'Save Changes'}
      </button>
    </form>
  );
};
```
