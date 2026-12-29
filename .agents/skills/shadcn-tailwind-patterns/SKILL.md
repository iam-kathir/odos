---
name: shadcn-tailwind-patterns
description: Build clean, composable UI component architectures using Tailwind CSS v4 design tokens, class-variance-authority (CVA), cn() utility merging, and accessible shadcn/ui + Radix primitives.
---

# shadcn/ui & Tailwind CSS Composition Patterns

Keep React/Tailwind codebases maintainable, accessible, and free of prop-sprawl.

## 1. Semantic Design Tokens First
- Define theme tokens in CSS variables (`--background`, `--foreground`, `--card`, `--muted`, `--accent`, `--border`, `--ring`) and reference them via semantic utility classes (`bg-card`, `text-muted-foreground`, `border-border`) instead of hardcoded hex codes or raw `bg-gray-100`.

## 2. Compound Components Over Boolean Prop Sprawl
- Avoid monolithic components with 15 boolean flags (`hasIcon`, `isCompact`, `showFooter`, `hideBorder`).
- Compose primitives cleanly:
```jsx
<Card>
  <CardHeader>
    <CardTitle>Monthly Revenue</CardTitle>
    <CardDescription>Updated 2 minutes ago</CardDescription>
  </CardHeader>
  <CardContent>...</CardContent>
</Card>
```

## 3. Variant Discipline (`cva` + `cn`)
- Use `class-variance-authority` (`cva`) for structured component variants (`variant`, `size`) and always allow consumer `className` overrides merged through `cn(...)` (`clsx` + `tailwind-merge`).
- Leverage Radix `asChild` to compose semantic `<Link>` / `<a>` elements inside styled `<Button>` components without nesting interactive elements.

