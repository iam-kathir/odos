---
name: motion-design
description: Applies LottieFiles motion design principles to create emotionally-driven, technically sound UI animations and transitions. Covers the Three Pillars, Motion Personalities, timing/easing tables, Disney principles, choreography, and 1/3 rules.
---

# Motion Design Skill (LottieFiles Framework)

Use this skill when creating UI animations (buttons, cards, modals, page transitions), micro-interactions, loading/success/error states, scroll choreography, or brand motion systems.

## Quick Reference: 8-Step Checklist
Before creating any animation, define:
1. **Emotional target?** — joy, calm, urgency, elegance
2. **Motion Personality?** — Playful, Premium, Corporate, Energetic
3. **Primary property?** — position, scale, rotation, opacity
4. **Duration?** — match element type & travel distance
5. **Easing family?** — entrance = decelerate (`ease-out`), exit = accelerate (`ease-in`)
6. **Hero element?** — lead with the primary focal point
7. **Secondary + ambient layers?** — add shadow, icon shift, or subtle background life
8. **1/3 rules?** — keep motion distance and simultaneous elements controlled

## Three Pillars (CRITICAL)
Every animation must satisfy:
- **Emotional Intent**: What should the viewer FEEL? (Drives easing, timing, amplitude)
- **Visual Narrative**: What's the micro-story? (`Setup -> Action -> Resolution`)
- **Motion Craft**: How do we make it believable? (Physics, secondary motion, arcs)

Always layer motion: **Primary** (main action) + **Secondary** (shadows, inner elements) + **Ambient** (subtle background life).

## Motion Personalities (Pick ONE per project)

| Archetype | Duration | Easing | Overshoot | Keywords |
|---|---|---|---|---|
| **Playful** | 150–300ms | `ease-out-back` | 10–20% | fun, bouncy, whimsical |
| **Premium** | 350–600ms | `cubic-bezier(0.4, 0, 0.2, 1)` | 0% | elegant, luxury, refined |
| **Corporate** | 200–400ms | `cubic-bezier(0.2, 0, 0, 1)` | 0–3% | clean, sharp, professional |
| **Energetic** | 100–250ms | `ease-out-expo` | 15–30% | bold, dynamic, fast |

## Duration & Easing Tables

| Element Type | Duration | Rationale |
|---|---|---|
| Tooltip / micro-feedback | 80–120ms | Must feel instant |
| Button press / toggle | 120–180ms | Responsive feedback |
| Icon transition | 150–250ms | Clear state change |
| Card enter / exit | 200–350ms | Spatial awareness |
| Modal / dialog | 300–400ms | Focus shift |
| Page transition | 400–600ms | Context switch |
| Dramatic reveal | 600–1200ms | Theatrical build |

- **Enter > Exit**: Entrances should be 30–50% longer than exits.
- **Industry Curves**:
  - Material 3 Default: `cubic-bezier(0.2, 0, 0, 1)`
  - Material 3 Emphasized Entrance: `cubic-bezier(0.05, 0.7, 0.1, 1)`
  - Material 3 Accelerate Exit: `cubic-bezier(0.3, 0, 1, 1)`
  - Apple HIG Standard: `cubic-bezier(0.25, 0.1, 0.25, 1)`
  - Bounce Settle: `cubic-bezier(0.175, 0.885, 0.32, 1.275)`

## Choreography & Quality Rules
- **1/3 Rule (Distance)**: No motion travels more than 1/3 of the screen without an intermediate keyframe.
- **1/3 Rule (Elements)**: With 3+ elements, keep no more than 1/3 in active motion simultaneously. Stagger cascades by `20–40ms`.
- **Never linear for spatial movement** (linear is only for continuous spinners/progress bars).
- **Never opacity-only** for major state changes — combine opacity with subtle translate or scale.
