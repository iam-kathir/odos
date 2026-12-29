---
name: glassmorphism
description: Build believable frosted glass UI, floating translucent panels, specular edge highlights, and 2026 Apple-style Liquid Glass SVG refraction with smooth hover/enter motion and accessible reduced-transparency fallbacks.
---

# Glassmorphism (Frosted & Liquid Glass)

Translucent, frosted UI: panels you can see through, blurred so the backdrop reads as soft color, rimmed by a bright edge of light, floating on layered shadow. Liquid glass adds SVG refraction and moving specular highlights.

## The Four Ingredients of Believable Glass
Every glass panel needs all four, or it reads as a flat translucent box:
1. **Frost**: `backdrop-filter: blur()` + `saturate()` to keep backdrop colors vivid.
2. **Translucency**: Semi-transparent fill (`rgba(255, 255, 255, 0.08–0.18)` for light glass; `rgba(0, 0, 0, 0.28–0.42)` for dark glass).
3. **Edge of Glass**: Hairline border brighter than the fill, ideally lit top-left -> dim bottom-right.
4. **Depth**: Layered `box-shadow` (ambient float drop shadow + inset top highlight + inset bottom shade).

```css
.glass {
  background: rgba(255, 255, 255, 0.12);
  backdrop-filter: blur(16px) saturate(160%);
  -webkit-backdrop-filter: blur(16px) saturate(160%);
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.25);
  box-shadow:
    0 8px 32px rgba(0, 0, 0, 0.25),
    inset 0 1px 0 rgba(255, 255, 255, 0.35),
    inset 0 -1px 0 rgba(0, 0, 0, 0.12);
}
```

- **Backdrop Rule**: `backdrop-filter` only works over busy backdrops (photos, mesh gradients, glowing orbs, video). Never put glass over a flat solid color.
- **Anti-Banding Grain**: Overlay a subtle inline SVG `feTurbulence` noise layer via `::after` at `opacity: 0.04–0.06` to eliminate stepped gradient banding.

## Motion: Animate the Glass Surface
```css
.glass {
  transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1),
              box-shadow 0.4s ease,
              background 0.4s ease;
}
.glass:hover {
  background: rgba(255, 255, 255, 0.18);
  transform: translateY(-4px);
  box-shadow:
    0 16px 48px rgba(0, 0, 0, 0.3),
    inset 0 1px 0 rgba(255, 255, 255, 0.5);
}
```
*Performance Tip*: Animating large `backdrop-filter: blur()` deltas every frame is expensive. Prefer animating `transform`, `box-shadow`, `background`, and a skewed white specular sweep gradient. Avoid nesting glass inside glass.

## Liquid Glass — SVG Refraction (Hero Accent)
Use on **one** hero element (never a large grid):
```html
<svg width="0" height="0" style="position:absolute">
  <filter id="liquid-glass">
    <feTurbulence type="fractalNoise" baseFrequency="0.008 0.012" numOctaves="2" seed="3" result="n">
      <animate attributeName="baseFrequency" dur="18s"
               values="0.008 0.012;0.012 0.008;0.008 0.012" repeatCount="indefinite"/>
    </feTurbulence>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="20" xChannelSelector="R" yChannelSelector="G"/>
  </filter>
</svg>
```

## Accessibility (Non-Negotiable)
```css
@media (prefers-reduced-transparency: reduce) {
  .glass {
    background: #1a1a2e;
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
  }
}
@media (prefers-reduced-motion: reduce) {
  .glass { transition: none; }
  .liquid { filter: none; }
}
@supports not (backdrop-filter: blur(1px)) {
  .glass { background: rgba(30, 30, 50, 0.88); }
}
```
Verify text contrast >= 4.5:1 against the brightest region behind the glass panel.

