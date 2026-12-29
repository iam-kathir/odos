---
name: svg-animation
description: Craft lightweight, crisp SVG animations including stroke draw-on effects, path morphing, motion-along-path, animated gradients, and interactive icons without heavy libraries.
---

# SVG Animation Skill

Use this skill when building self-drawing line art, animated logos, loaders, flowing connectors, morphing icons, or motion-along-path effects.

## 1. Stroke Draw-On (Line Drawing)
Measure path length dynamically (or normalize with `pathLength="1"`):
```html
<svg viewBox="0 0 200 60" fill="none">
  <path
    d="M10 40 Q 60 5, 110 30 T 190 20"
    pathLength="1"
    stroke="currentColor"
    stroke-width="3"
    stroke-linecap="round"
    class="draw-path"
  />
</svg>
```
```css
.draw-path {
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  animation: draw 1.2s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}
@keyframes draw {
  to { stroke-dashoffset: 0; }
}
```
*Tip*: Setting `pathLength="1"` eliminates manual `getTotalLength()` math and works cleanly in pure CSS.

## 2. Motion Along a Path
Use CSS `offset-path` (widely supported) or SVG `<animateMotion>`:
```css
.orbiter {
  offset-path: path("M 20 80 C 80 10, 180 10, 240 80");
  offset-rotate: auto;
  animation: travel 3s ease-in-out infinite alternate;
}
@keyframes travel {
  from { offset-distance: 0%; }
  to { offset-distance: 100%; }
}
```

## 3. Path Morphing
- For smooth CSS/SMIL morphing, both `d` paths must have the **same number and types of commands**.
- For arbitrary shape-to-shape morphing in production, use GSAP `MorphSVGPlugin` or `flubber`.

## 4. Animated Icons & Optimization
- Always set `vector-effect="non-scaling-stroke"` if scaling stroked shapes so line weights don't warp.
- Set `transform-box: fill-box; transform-origin: center;` before rotating or scaling individual SVG child elements.
- Respect `prefers-reduced-motion: reduce` by jumping drawn paths to `stroke-dashoffset: 0` immediately.
