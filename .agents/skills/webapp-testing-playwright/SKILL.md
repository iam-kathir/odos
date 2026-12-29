---
name: webapp-testing-playwright
description: Automated frontend verification, responsive screenshot audits, animation state-freeze captures, console error detection, and end-to-end user flow testing with Playwright.
---

# Webapp Testing & Visual Verification (Playwright)

Verify every frontend build in a real headless browser before declaring it finished.

## Verification Loop
1. **Start Local Server** (or load standalone HTML file directly).
2. **Check Console & Network**: Fail immediately on uncaught `pageerror`, React hydration warnings, or 404 asset requests.
3. **Responsive Matrix**: Capture screenshots at Desktop (`1440×900`), Tablet (`768×1024`), and Mobile (`390×844`) — verify zero horizontal overflow (`document.documentElement.scrollWidth <= window.innerWidth`).
4. **Interactive States**: Test hover, focus, modal open/close (`Escape`), form validation errors, and dark/light theme toggles.
5. **Accessibility Check**: Verify `prefers-reduced-motion: reduce` and keyboard `Tab` order.

## Quick Playwright CLI Snippets
```bash
# Capture desktop & mobile screenshots
npx playwright screenshot --viewport-size="1440,900" http://localhost:3000 desktop.png
npx playwright screenshot --viewport-size="390,844" http://localhost:3000 mobile.png

# Capture full scrolling page
npx playwright screenshot --full-page http://localhost:3000 full.png
```
