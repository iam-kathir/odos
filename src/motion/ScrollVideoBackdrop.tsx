"use client";

import { useEffect, useRef, useState } from "react";

const VERT_SRC = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FRAG_SRC = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;

uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uMouse;
uniform float uVelocity;
uniform vec3 uBg;
uniform vec3 uBlob1;
uniform vec3 uBlob2;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

void main() {
  vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
  vec2 uv = (vUv - 0.5) * aspect;

  float t = uTime * 0.24;
  float breath = 1.0 + clamp(uVelocity * 0.18, 0.0, 0.35);

  // Subtle organic flow distortion
  float n = noise(uv * 2.2 + vec2(t * 0.45, -t * 0.32));
  vec2 flow = vec2(n - 0.5) * (0.14 + clamp(uVelocity * 0.08, 0.0, 0.15));

  // Blob 1: Cursor-pulled molten ember
  vec2 mouseOffset = (uMouse - 0.5) * aspect * 0.45;
  vec2 pos1 = vec2(0.28 * cos(t * 0.8), 0.18 * sin(t * 0.6)) + mouseOffset + flow;
  float d1 = length(uv - pos1);
  float b1 = smoothstep(0.95 * breath, 0.05, d1);

  // Blob 2: Counter-drifting warm amber depth
  vec2 pos2 = vec2(-0.34 * sin(t * 0.55), -0.22 * cos(t * 0.7)) - flow * 0.8;
  float d2 = length(uv - pos2);
  float b2 = smoothstep(1.05 * breath, 0.08, d2);

  vec3 col = uBg;
  col = mix(col, mix(uBlob1, uBg, 0.32), b1 * 0.72);
  col = mix(col, mix(uBlob2, uBg, 0.42), b2 * 0.55);

  // Subtle vignette & micro film grain
  float vig = smoothstep(1.35, 0.28, length(uv));
  col *= mix(0.68, 1.0, vig);
  float grain = (hash(vUv * uResolution + fract(uTime) * 100.0) - 0.5) * 0.025;
  col += grain;

  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

interface MoodPalette {
  bg: [number, number, number];
  blob1: [number, number, number];
  blob2: [number, number, number];
}

const MOODS: MoodPalette[] = [
  // Hero: Obsidian + Signal Orange + Warm Amber
  { bg: [0.063, 0.063, 0.063], blob1: [0.957, 0.467, 0.208], blob2: [1.0, 0.608, 0.384] },
  // Mid-story: Charcoal + Copper + Warm Ivory hint
  { bg: [0.095, 0.085, 0.08], blob1: [0.847, 0.353, 0.09], blob2: [0.961, 0.941, 0.91] },
  // Pinned Stage: Deep Espresso + Molten Orange + Amber
  { bg: [0.08, 0.065, 0.058], blob1: [0.957, 0.467, 0.208], blob2: [0.98, 0.55, 0.28] },
  // Closing: Pure Obsidian + Charcoal + Ember
  { bg: [0.063, 0.063, 0.063], blob1: [0.957, 0.467, 0.208], blob2: [0.145, 0.145, 0.145] },
];

function lerp3(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
}

function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/**
 * Real-time 60fps Mood-Based WebGL2 GLSL Fragment Shader Backdrop.
 * Smoothly interpolates chapter palettes on scroll, breathes with scroll velocity,
 * and responds subtly to cursor position—with CSS fallback for reduced motion or no WebGL2.
 */
export function ScrollVideoBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) {
      setFallback(true);
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      powerPreference: "high-performance",
    });
    if (!gl) {
      setFallback(true);
      return;
    }

    const vert = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const frag = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vert || !frag) {
      setFallback(true);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      setFallback(true);
      return;
    }
    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      setFallback(true);
      return;
    }

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );

    const aPos = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(program, "uTime");
    const uResolution = gl.getUniformLocation(program, "uResolution");
    const uMouse = gl.getUniformLocation(program, "uMouse");
    const uVelocity = gl.getUniformLocation(program, "uVelocity");
    const uBg = gl.getUniformLocation(program, "uBg");
    const uBlob1 = gl.getUniformLocation(program, "uBlob1");
    const uBlob2 = gl.getUniformLocation(program, "uBlob2");

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(window.innerWidth * dpr * 0.65);
      canvas.height = Math.floor(window.innerHeight * dpr * 0.65);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    window.addEventListener("resize", resize);

    let targetMouseX = 0.5;
    let targetMouseY = 0.5;
    let smoothMouseX = 0.5;
    let smoothMouseY = 0.5;
    let lastScrollY = window.scrollY;
    let smoothVelocity = 0;

    const canHover = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;

    const onPointerMove = (e: PointerEvent) => {
      if (!canHover) return;
      targetMouseX = e.clientX / Math.max(window.innerWidth, 1);
      targetMouseY = 1.0 - e.clientY / Math.max(window.innerHeight, 1);
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    let rafId = 0;
    const start = performance.now();

    const render = (now: number) => {
      if (document.visibilityState === "visible") {
        const elapsed = (now - start) * 0.001;
        const doc = document.documentElement;
        const maxScroll = Math.max(1, doc.scrollHeight - doc.clientHeight);
        const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));

        const rawVel = Math.abs(window.scrollY - lastScrollY) * 0.04;
        lastScrollY = window.scrollY;
        smoothVelocity += (rawVel - smoothVelocity) * 0.12;

        smoothMouseX += (targetMouseX - smoothMouseX) * 0.06;
        smoothMouseY += (targetMouseY - smoothMouseY) * 0.06;

        const scaled = progress * (MOODS.length - 1);
        const idx = Math.min(MOODS.length - 2, Math.floor(scaled));
        const localT = scaled - idx;
        const a = MOODS[idx];
        const b = MOODS[idx + 1];

        const bg = lerp3(a.bg, b.bg, localT);
        const blob1 = lerp3(a.blob1, b.blob1, localT);
        const blob2 = lerp3(a.blob2, b.blob2, localT);

        gl.useProgram(program);
        gl.uniform1f(uTime, elapsed);
        gl.uniform2f(uResolution, canvas.width, canvas.height);
        gl.uniform2f(uMouse, smoothMouseX, smoothMouseY);
        gl.uniform1f(uVelocity, smoothVelocity);
        gl.uniform3f(uBg, bg[0], bg[1], bg[2]);
        gl.uniform3f(uBlob1, blob1[0], blob1[1], blob1[2]);
        gl.uniform3f(uBlob2, blob2[0], blob2[1], blob2[2]);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      gl.deleteBuffer(buf);
      gl.deleteProgram(program);
      gl.deleteShader(vert);
      gl.deleteShader(frag);
    };
  }, []);

  if (fallback) {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none bg-[#101010]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 70% 25%, rgba(244,119,53,0.22), transparent 55%)",
        }}
      />
    );
  }

  return (
    <div aria-hidden="true" className="fixed inset-0 z-0 pointer-events-none">
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
}
