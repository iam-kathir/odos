"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const TOTAL_FRAMES = 150;

function frameUrl(index: number): string {
  const num = String(index + 1).padStart(4, "0");
  return `/media/frames/frame_${num}.webp`;
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  cw: number,
  ch: number
) {
  const iw = img.naturalWidth || 1280;
  const ih = img.naturalHeight || 720;
  const scale = Math.max(cw / iw, ch / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  const dx = (cw - dw) * 0.5;
  const dy = (ch - dh) * 0.5;
  ctx.drawImage(img, dx, dy, dw, dh);
}

function findNearestLoaded(
  frames: (HTMLImageElement | null)[],
  target: number
): HTMLImageElement | null {
  if (frames[target]) return frames[target];
  for (let offset = 1; offset < TOTAL_FRAMES; offset++) {
    const right = target + offset;
    if (right < TOTAL_FRAMES && frames[right]) return frames[right];
    const left = target - offset;
    if (left >= 0 && frames[left]) return frames[left];
  }
  return null;
}

/**
 * 60fps Apple-grade Canvas Frame Sequence Scrubber.
 * Uses adaptive stride (50-frame cadence on mobile/save-data, 150 on desktop)
 * and 350ms frame-zero fade-in with non-blocking initial paint.
 */
export function ScrollVideoBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const navConn = (
      navigator as Navigator & {
        connection?: { saveData?: boolean };
      }
    ).connection;
    const useLeanStride =
      Boolean(navConn?.saveData) || window.innerWidth < 640;
    const stride = useLeanStride ? 3 : 1;

    let disposed = false;
    const frames: (HTMLImageElement | null)[] = new Array(TOTAL_FRAMES).fill(null);
    let targetFrame = 0;
    let currentFrame = 0;
    let lastDrawn = -1;
    let rafId = 0;
    let gsapCtx: gsap.Context | null = null;

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      lastDrawn = -1;
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const drawFrame = (idx: number) => {
      const clamped = Math.max(0, Math.min(TOTAL_FRAMES - 1, idx));
      const img = findNearestLoaded(frames, clamped);
      if (!img) return;
      drawCover(ctx, img, canvas.width, canvas.height);
      lastDrawn = clamped;
    };

    const loadSingle = (idx: number): Promise<void> =>
      new Promise((resolve) => {
        if (disposed || frames[idx]) {
          resolve();
          return;
        }
        const img = new Image();
        img.decoding = "async";
        img.onload = () => {
          if (!disposed) {
            frames[idx] = img;
            if (idx === 0) {
              setReady(true);
              drawFrame(0);
            }
          }
          resolve();
        };
        img.onerror = () => resolve();
        img.src = frameUrl(idx);
      });

    const loadSequence = async () => {
      await loadSingle(0);
      if (disposed || prefersReducedMotion) return;

      const keyIndices: number[] = [];
      for (let i = 6; i < TOTAL_FRAMES; i += 6) keyIndices.push(i);
      await Promise.all(keyIndices.map(loadSingle));

      const rest: number[] = [];
      for (let i = stride; i < TOTAL_FRAMES; i += stride) {
        if (i % 6 !== 0) rest.push(i);
      }

      const batchSize = 8;
      for (let i = 0; i < rest.length; i += batchSize) {
        if (disposed) break;
        await Promise.all(rest.slice(i, i + batchSize).map(loadSingle));
      }
    };

    loadSequence();

    if (!prefersReducedMotion) {
      gsapCtx = gsap.context(() => {
        ScrollTrigger.create({
          trigger: document.body,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
          onUpdate: (self) => {
            targetFrame = self.progress * (TOTAL_FRAMES - 1);
          },
        });
      });

      const tick = () => {
        currentFrame += (targetFrame - currentFrame) * 0.22;
        const rounded = Math.round(currentFrame);
        if (rounded !== lastDrawn) {
          drawFrame(rounded);
        }
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      window.removeEventListener("resize", resizeCanvas);
      if (rafId) cancelAnimationFrame(rafId);
      gsapCtx?.revert();
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-0 pointer-events-none transition-opacity duration-350 ${
        ready ? "opacity-85" : "opacity-0"
      }`}
    >
      <canvas ref={canvasRef} className="w-full h-full block" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#101010]/55 via-[#101010]/25 to-[#101010]/75" />
    </div>
  );
}
