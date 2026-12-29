---
name: web-performance-vitals
description: Optimization protocols and diagnostics for modern web performance and Google Core Web Vitals (LCP, INP, CLS). Covers asset optimization (WebP/AVIF formats, responsive picture elements, font preloading and display swap), cumulative layout shift prevention, main-thread unblocking with Web Workers, code splitting, dynamic imports, and Lighthouse performance auditing.
---

# Web Performance & Core Web Vitals Optimization

This skill provides checklists, coding patterns, and diagnostic strategies for achieving 95+ Lighthouse scores and sub-second load times.

---

## 1. Core Web Vitals Thresholds (Good Targets)

* **LCP (Largest Contentful Paint)**: $\le 2.5\text{s}$ (Time until main hero image or text block renders).
* **INP (Interaction to Next Paint)**: $\le 200\text{ms}$ (Responsiveness to user taps, clicks, and keystrokes).
* **CLS (Cumulative Layout Shift)**: $\le 0.1$ (Visual stability during page load).

---

## 2. Eliminating Cumulative Layout Shift (CLS)

1. **Always Reserve Space for Media**:
   Always provide `width`, `height`, or `aspect-ratio` on `<img>`, `<video>`, and canvas elements:
   ```html
   <!-- Correct: Browser reserves layout box before image downloads -->
   <img src="hero.webp" alt="Dashboard Preview" width="1200" height="675" style="aspect-ratio: 16 / 9; width: 100%; height: auto;" />
   ```
2. **Prevent Font Swap Layout Jitter**:
   Use `font-display: swap` paired with matching fallback font metrics (`size-adjust`, `ascent-override`) to avoid FOIT/FOUT shift:
   ```css
   @font-face {
     font-family: 'Space Grotesk';
     src: url('/fonts/space-grotesk.woff2') format('woff2');
     font-display: swap;
   }
   ```
3. **Dynamic Elements / Banners**:
   Reserve container height for dynamic content (toasts, promo banners, user status bars) before mounting.

---

## 3. Optimizing Largest Contentful Paint (LCP)

1. **Prioritize the Hero Resource**:
   Preload the primary hero image or font in `<head>`:
   ```html
   <link rel="preload" as="image" href="/assets/hero-banner.webp" type="image/webp" fetchpriority="high" />
   ```
2. **Lazy-Load Everything Offscreen**:
   Never lazy-load the hero image. Add `loading="lazy"` and `decoding="async"` exclusively to below-the-fold images:
   ```html
   <img src="footer-graphic.webp" loading="lazy" decoding="async" alt="Footer map" />
   ```
3. **Modern Formats & Responsive Crops**:
   Use `<picture>` with AVIF / WebP and fallback:
   ```html
   <picture>
     <source srcset="hero-mobile.avif 600w, hero-desktop.avif 1200w" type="image/avif" />
     <source srcset="hero-mobile.webp 600w, hero-desktop.webp 1200w" type="image/webp" />
     <img src="hero-fallback.jpg" alt="Hero overview" width="1200" height="675" />
   </picture>
   ```

---

## 4. Minimizing Interaction to Next Paint (INP)

1. **Break Up Long Tasks (>50ms)**:
   Avoid executing heavy loops synchronously on the main UI thread. Yield control back to the browser:
   ```javascript
   // Yield control to let user interaction paint
   export async function yieldToMain() {
     return new Promise((resolve) => {
       if ('scheduler' in window && 'yield' in window.scheduler) {
         window.scheduler.yield().then(resolve);
       } else {
         setTimeout(resolve, 0);
       }
     });
   }
   ```
2. **Debounce High-Frequency Handlers**:
   Debounce or throttle `resize`, `scroll`, and search input queries. Use `requestAnimationFrame` for visual updates.

---

## 5. Code-Splitting & Bundle Budgeting

1. **Dynamic Route / Component Imports**:
   ```javascript
   // Split heavy charts, 3D scenes, or editors into separate async chunks
   const HeavyThreeScene = React.lazy(() => import('./components/ThreeScene'));
   ```
2. **Vite Rollup Chunk Splitting**:
   ```javascript
   // vite.config.js
   export default {
     build: {
       rollupOptions: {
         output: {
           manualChunks: {
             vendor: ['react', 'react-dom'],
             graphics: ['three', 'gsap'],
           },
         },
       },
     },
   };
   ```
