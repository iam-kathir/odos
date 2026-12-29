---
name: threejs-webgl-3d
description: Build modern, 60fps interactive 3D scenes, hero canvases, shaders, and WebGL/WebGPU experiences using up-to-date Three.js and React Three Fiber patterns.
---

# Modern Three.js & WebGL 3D Skill

Use this skill for interactive 3D hero backgrounds, floating glass/metallic objects, particle fields, and product showcases.

## 1. Modern API Hygiene (Avoid Deprecated Patterns)
- Use `THREE.Timer` (or R3F `useFrame((state, delta) => ...)`) with clamped `delta = Math.min(delta, 0.05)` so tab-switching never causes giant physics jumps.
- Configure proper color management (`renderer.toneMapping = THREE.ACESFilmicToneMapping`, `outputColorSpace = THREE.SRGBColorSpace`).
- Cap pixel ratio: `renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))` to protect laptop/mobile GPUs.

## 2. Lighting & Material Craft
- Never rely on flat `AmbientLight` alone. Combine an environment map (`<Environment preset="city" />` or PMREM HDR) with a warm key `DirectionalLight` and a cool rim light.
- For tactile glass/crystal objects, use `MeshPhysicalMaterial` with `transmission: 1`, `roughness: 0.08`, `ior: 1.5`, and `thickness: 0.5`.

## 3. Performance & Lifecycle
- Use `InstancedMesh` for >50 repeated particles/objects (1 draw call instead of hundreds).
- Always dispose geometries, materials, and textures on unmount, and pause the `requestAnimationFrame` loop when scrolled out of the viewport (`IntersectionObserver`).
- Provide a clean static/CSS-gradient fallback if WebGL context creation fails or `prefers-reduced-motion: reduce` is enabled.

