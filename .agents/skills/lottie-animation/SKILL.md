---
name: lottie-animation
description: Integrate, control, theme, scroll-sync, and optimize Lottie (.lottie / .json) animations in websites and React/Next.js apps using @lottiefiles/dotlottie-web and @lottiefiles/dotlottie-react.
---

# Lottie Animation Skill

Use this skill when embedding, controlling, or optimizing vector animations in `.lottie` (dotLottie) or `.json` format on the web.

## 1. Format & Runtime Choice
- **Prefer `.lottie` over `.json`**: `.lottie` is a compressed archive (often 60–80% smaller) supporting multiple animations, state machines, and bundled assets.
- **Recommended Packages**:
  - React / Next.js: `@lottiefiles/dotlottie-react`
  - Vanilla JS / HTML: `@lottiefiles/dotlottie-web` (Canvas/WebGL renderer — faster and lower DOM overhead than legacy `lottie-web` SVG player).

## 2. React Implementation Pattern
```jsx
import { DotLottieReact } from "@lottiefiles/dotlottie-react";

export function AnimatedBadge() {
  const [dotLottie, setDotLottie] = useState(null);

  return (
    <div
      onMouseEnter={() => dotLottie?.play()}
      onMouseLeave={() => dotLottie?.pause()}
    >
      <DotLottieReact
        src="/animations/hero-icon.lottie"
        loop
        autoplay={false}
        dotLottieRefCallback={setDotLottie}
        style={{ width: 120, height: 120 }}
      />
    </div>
  );
}
```

## 3. Interactive & Scroll Control
- **Hover / Click Triggers**: Play forward on hover (`setMode('forward')`), reverse on leave (`setMode('reverse')`), or jump to specific named markers (`setSegment(startFrame, endFrame)`).
- **Scroll Scrubbing**: Sync `dotLottie.setFrame(progress * totalFrames)` with IntersectionObserver or GSAP ScrollTrigger.
- **Dynamic Theming**: Use dotLottie themes or slot overrides to swap stroke/fill colors for Dark vs. Light mode without exporting duplicate files.

## 4. Performance & Accessibility
- Lazy-load below-the-fold Lottie animations with `IntersectionObserver` — pause playback when scrolled off-screen so CPU/GPU stays idle.
- Honor `prefers-reduced-motion: reduce`: render a static poster frame (`setFrame(keyFrame)` + `autoplay={false}`) instead of looping motion.
- Keep vector anchor counts lean; avoid heavy blur/drop-shadow After Effects expressions that force software rasterization.

