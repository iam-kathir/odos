"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface ScrollVideoBackdropProps {
  videoSrc?: string | null;
}

/**
 * Scroll-scrubbed 1080p background video layer.
 * Uses smooth targetTime interpolation + GSAP ScrollTrigger so the video
 * flows forward and backward cleanly behind frosted glassmorphism panels.
 */
export function ScrollVideoBackdrop({
  videoSrc = "/media/odos-story.mp4",
}: ScrollVideoBackdropProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !videoSrc) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let ctx: gsap.Context | null = null;
    let rafId = 0;
    let targetTime = 0;

    const onLoadedMetadata = () => {
      if (!Number.isFinite(video.duration) || video.duration <= 0) return;
      setReady(true);

      if (prefersReducedMotion) {
        video.currentTime = 0;
        return;
      }

      ctx = gsap.context(() => {
        ScrollTrigger.create({
          trigger: document.body,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
          onUpdate: (self) => {
            targetTime = self.progress * video.duration;
          },
        });
      });

      const smoothTick = () => {
        const diff = targetTime - video.currentTime;
        if (Math.abs(diff) > 0.015) {
          video.currentTime += diff * 0.22;
        }
        rafId = requestAnimationFrame(smoothTick);
      };
      rafId = requestAnimationFrame(smoothTick);
    };

    const onError = () => setReady(false);

    if (video.readyState >= 1) {
      onLoadedMetadata();
    } else {
      video.addEventListener("loadedmetadata", onLoadedMetadata);
    }
    video.addEventListener("error", onError);

    return () => {
      video.removeEventListener("loadedmetadata", onLoadedMetadata);
      video.removeEventListener("error", onError);
      if (rafId) cancelAnimationFrame(rafId);
      ctx?.revert();
    };
  }, [videoSrc]);

  if (!videoSrc) return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 -z-10 pointer-events-none transition-opacity duration-700 ${
        ready ? "opacity-85" : "opacity-0"
      }`}
    >
      <video
        ref={videoRef}
        src={videoSrc}
        muted
        playsInline
        preload="auto"
        className="w-full h-full object-cover"
      />
      {/* Cinematic vignette for high text legibility */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#101010]/55 via-[#101010]/25 to-[#101010]/75" />
    </div>
  );
}
