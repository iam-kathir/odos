---
name: gsap-web
description: Build high-performance, scroll-driven and timeline-choreographed web animations using GSAP (GreenSock), ScrollTrigger, SplitText, Flip, @gsap/react (useGSAP), and Lenis smooth scroll.
---

# GSAP Web Animation Skill

Use this skill for scroll-triggered narratives, pinned sections, scrubbed timelines, kinetic text reveals, floating parallax windows, and FLIP layout transitions.

## 1. React Setup (`@gsap/react`)
Always use `useGSAP()` with a container `scope` so GSAP cleans up all tweens and ScrollTriggers automatically on unmount (preventing React StrictMode double-fire bugs):

```jsx
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function HeroSection() {
  const container = useRef(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(".hero-line", {
        y: 40,
        opacity: 0,
        duration: 0.8,
        stagger: 0.08,
        ease: "power3.out",
      });
    });
  }, { scope: container });

  return <section ref={container}>...</section>;
}
```

## 2. ScrollTrigger & Pinning Patterns
- **Scrubbed Reveal**: Tie progress directly to scroll with `scrub: 0.8` (smooth catch-up) or `scrub: true` (1:1 instant).
- **Pinned Storytelling**: Pin a container (`pin: true, start: "top top", end: "+=2000"`) while scrubbing inner layers (floating cards, depth parallax, progress bars).
- **Floating Windows / Parallax**: Animate `yPercent` on GPU-composited layers (`force3D: true`). Give foreground cards faster `yPercent` than background layers for authentic depth.
- **Refresh**: Call `ScrollTrigger.refresh()` after dynamic fonts, images, or accordions change document height.

## 3. Timelines, SplitText & Flip
- **Timelines**: Use position parameters (`"<"`, `"-=0.25"`, `"+=0.1"`) to overlap motions so choreography feels fluid, never one-at-a-time robotic.
- **Kinetic Typography**: Animate masked lines/words (`overflow: hidden` wrapper + `yPercent: 100 -> 0`) with `stagger: 0.05` and `ease: "power4.out"`.
- **GSAP Flip**: Capture layout state (`const state = Flip.getState(".card")`), mutate DOM/classes, then call `Flip.from(state, { duration: 0.5, ease: "power2.inOut", absolute: true })` for seamless grid/modal morphing.

## 4. Performance & Lenis Smooth Scroll
- Animate only `x`, `y`, `scale`, `rotation`, `opacity`, and `clipPath`. Never animate `top`, `left`, `width`, or `height`.
- Sync Lenis cleanly:
```js
lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);
```
- Always gate motion with `gsap.matchMedia()` for `(prefers-reduced-motion: no-preference)`.
