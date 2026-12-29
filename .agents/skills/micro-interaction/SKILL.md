---
name: micro-interaction
description: Design and implement tactile UI micro-interactions — hover/press feedback, toggles, toasts, drawers, floating modals, list reordering, and shared-element layout transitions using Framer Motion (motion/react) and modern CSS.
---

# Micro-Interactions (UI Motion)

Small, functional motion that makes an interface feel responsive and alive. The goal is feedback and spatial continuity, not decoration.

## Core Principles
- **Duration Band**: Live in `100–250ms`. Anything over `400ms` feels laggy for direct click/tap feedback.
- **GPU Only**: Animate `transform` and `opacity` only. Avoid animating `width`, `height`, `top`, or `left`.
- **Instant Press Feedback**: `scale: 0.96` on tap with a snappy spring.
- **Asymmetric Timing**: Enter slightly slower (`ease-out`: `cubic-bezier(0.16, 1, 0.3, 1)`), exit faster (`ease-in`).
- **Continuous States**: Loading -> Success -> Error should morph smoothly in place rather than jump-cutting.

## Framer Motion (`motion/react`) Essentials

### Gestures & Springs
```jsx
import { motion } from "motion/react";

<motion.button
  whileHover={{ scale: 1.03 }}
  whileTap={{ scale: 0.96 }}
  transition={{ type: "spring", stiffness: 400, damping: 30 }}
/>
```
*Spring tuning*: `stiffness: 400, damping: 30` = crisp UI default; lower damping (`12–18`) = playful bounce.

### Enter / Exit (`AnimatePresence`)
```jsx
import { AnimatePresence, motion } from "motion/react";

<AnimatePresence mode="popLayout">
  {open && (
    <motion.div
      key="panel"
      initial={{ opacity: 0, y: 8, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.98 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
    />
  )}
</AnimatePresence>
```

### Layout & Shared-Element "Magic Move"
- Add `layout` to list items for automatic spring reordering.
- Give two components the same `layoutId="active-pill"` (e.g., active tab indicator or expanding card -> modal) for effortless shared-element morphing.
- Wrap your app root in `<MotionConfig reducedMotion="user">` to automatically honor OS accessibility preferences.

## Pure CSS Path (Zero JS)
```css
.toast {
  transition: opacity 0.2s ease, transform 0.2s ease;
  transition-behavior: allow-discrete;
}
.toast[hidden] { display: none; }
@starting-style {
  .toast { opacity: 0; transform: translateY(8px); }
}
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```
