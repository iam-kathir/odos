# ODOS — High-Profile Podcast Website Workspace

This repository is configured for designing and building a simple, luxury, high-profile podcast web application featuring real-time 3D WebGL visuals, GSAP ScrollTrigger + Lenis choreography, and tactile UI micro-interactions.

## Connected MCP Servers

Use the following active MCP servers during design, build, and verification:

- **StitchMCP**: Design system creation, screen exploration, and visual iteration.
- **figma_figma**: Figma design context, variable tokens, Code Connect, and asset exports.
- **context7**: Up-to-date official documentation for `three`, `gsap`, `motion`, `react`, `lenis`, and `tailwindcss`.
- **playwright-browser** / **chrome-devtools-mcp**: Live browser rendering, animation inspection, console/network checks, and responsive visual audits.
- **firecrawl_firecrawl**: Reference research and inspiration scraping.
- **github-mcp-server**: Repository management, commits, and PRs.

## Repository-Local Skills (`.agents/skills/`)

Always consult the skills in `.agents/skills/` before implementing UI, 3D scenes, or motion choreography:

- `frontend-design` — Bold, bespoke editorial & luxury aesthetic direction.
- `gsap-web` — ScrollTrigger pinning, scrubbed timelines, kinetic text, and Lenis sync.
- `motion-design` — Motion personalities, easing curves, 1/3 choreography rules.
- `micro-interaction` — Spring physics, `AnimatePresence`, shared `layoutId` transitions.
- `svg-animation` — Lightweight animated waveforms, stroke draws, and icons.
- `design-system` — Primitive -> semantic -> component design token architecture.
- `creative-motion-frontend` — High-craft creative coding and shader/scroll patterns.
- `design-taste-frontend` — Anti-generic visual refinement and typographic hierarchy.
- `web-performance-vitals` — 60fps GPU-composited motion, WebGL budget, and Core Web Vitals.
- `webapp-testing-playwright` — Automated Playwright visual & interaction verification.

## Directory Layout

- `src/scenes/` — Three.js / WebGL 3D canvases, shaders, and audio-reactive meshes
- `src/motion/` — GSAP timelines, ScrollTrigger hooks, Lenis provider, Motion variants
- `src/components/` — Reusable UI primitives, audio player, episode modal/drawer
- `src/sections/` — Top-level page sections (Hero, Featured Episode, Archive, Studio, Host, Subscribe)
- `src/data/` — Episode catalog, chapters, transcripts, and show metadata
- `src/styles/` — Design tokens, CSS custom properties, and typography scale
- `docs/` — Product plan, architectural notes, and design specifications

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
