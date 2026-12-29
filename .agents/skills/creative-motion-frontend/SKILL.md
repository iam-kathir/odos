---
name: creative-motion-frontend
description: Production guide and implementation patterns for creative frontend motion design, 3D WebGL scenes with Three.js, GSAP ScrollTrigger timelines, Framer Motion spring physics, Lenis smooth scrolling, and GPU-accelerated canvas animations. Use when designing, building, or debugging complex web animations, interactive graphics, micro-interactions, or scroll-driven choreography.
---

# Creative Motion & Frontend Graphics Guide

This skill provides architecture standards, battle-tested recipes, and performance safeguards for implementing modern web animations, 3D graphics, and scroll-driven motion.

---

## 1. Core Performance Laws (60/120fps)

1. **Composite-Only Properties**:
   * Animate exclusively `transform` (`translate3d`, `scale`, `rotate`) and `opacity`.
   * **Never** animate `width`, `height`, `top`, `left`, `margin`, or `padding` during scroll or high-frequency loops—these force continuous CPU layout reflows.
2. **Layer Promotion & Memory**:
   * Use `will-change: transform` only when actively animating an element, and remove it after completion to prevent GPU memory bloat.
3. **Accessibility**:
   * Always wrap motion systems in a `@media (prefers-reduced-motion: reduce)` check or programmatic fallback.

---

## 2. GSAP & ScrollTrigger Choreography

GSAP is the standard for multi-step timelines, SVG morphing, and scrubbed scroll interactions.

### Setup & React / Vite Context Cleanup
```javascript
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// Always use gsap.context() inside React useEffect/useLayoutEffect for safe garbage collection
useEffect(() => {
  const ctx = gsap.context(() => {
    // Staggered entrance
    gsap.from('.stagger-item', {
      y: 40,
      opacity: 0,
      duration: 0.8,
      stagger: 0.1,
      ease: 'power3.out',
    });

    // Pinned scroll-scrubbed element
    gsap.to('.hero-visual', {
      scrollTrigger: {
        trigger: '.hero-container',
        start: 'top top',
        end: 'bottom top',
        scrub: 1, // Smooth interpolation
        pin: true,
      },
      scale: 1.25,
      rotation: 5,
    });
  });

  return () => ctx.revert(); // Automatically kills triggers and restores initial styles
}, []);
```

---

## 3. Smooth Scrolling (Lenis + ScrollTrigger Sync)

When pairing buttery smooth scrolling with ScrollTrigger, synchronize the ticker to avoid stutter:

```javascript
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const lenis = new Lenis({
  lerp: 0.1,
  wheelMultiplier: 1.0,
  smoothWheel: true,
});

// Update ScrollTrigger on every Lenis scroll tick
lenis.on('scroll', ScrollTrigger.update);

// Direct GSAP ticker through Lenis
gsap.ticker.add((time) => {
  lenis.raf(time * 1000);
});
gsap.ticker.lagSmoothing(0);
```

---

## 4. Three.js / WebGL 3D Foundations

For interactive 3D graphics, particles, and custom shaders:

### Essential Canvas Boilerplate
```javascript
import * as THREE from 'three';

const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  45,
  container.clientWidth / container.clientHeight,
  0.1,
  1000
);
camera.position.z = 5;

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: true, // Transparent canvas background
  powerPreference: 'high-performance'
});
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // Cap at 2x to avoid mobile GPU strain
container.appendChild(renderer.domElement);

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
dirLight.position.set(5, 10, 7);
scene.add(ambientLight, dirLight);

// Animation Loop
let animId;
const clock = new THREE.Clock();

function animate() {
  animId = requestAnimationFrame(animate);
  const elapsedTime = clock.getElapsedTime();
  
  // Custom rotation/interaction
  mesh.rotation.y = elapsedTime * 0.4;
  
  renderer.render(scene, camera);
}
animate();

// Resize handler
window.addEventListener('resize', () => {
  camera.aspect = container.clientWidth / container.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(container.clientWidth, container.clientHeight);
});
```

---

## 5. Framer Motion (Spring Physics & Micro-Interactions)

For interactive UI components and layout animations in React:

```jsx
import { motion, AnimatePresence } from 'framer-motion';

// Tactile Spring Button
export const SpringButton = ({ children, onClick }) => (
  <motion.button
    whileHover={{ scale: 1.04 }}
    whileTap={{ scale: 0.96 }}
    transition={{ type: 'spring', stiffness: 400, damping: 17 }}
    onClick={onClick}
    className="btn-primary"
  >
    {children}
  </motion.button>
);

// Staggered Container
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { type: 'spring', damping: 20 } }
};
```

---

## 6. Inspection & Verification Checklist
* [ ] **DevTools Performance Trace**: 60fps steady; no red frame warnings during scroll or interaction.
* [ ] **GPU Memory Check**: WebGL textures disposed properly on unmount (`geometry.dispose()`, `material.dispose()`).
* [ ] **Mobile Touch Test**: Scrubbed animations do not hijack or block native touch scrolling unexpectedly.
* [ ] **Reduced Motion Fallback**: Tested with CSS `@media (prefers-reduced-motion: reduce)`.
