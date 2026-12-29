"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface ScrollVideoBackdropProps {
  videoSrc?: string | null;
}

/**
 * Apple-style scroll-scrubbed background video layer.
 * Drop a Google Flow / Veo MP4 at `public/media/odos-story.mp4` (or pass a URL)
 * and the video scrubs smoothly forward & backward with page scroll.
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
    if (prefersReducedMotion) return;

    let ctx: gsap.Context | null = null;

    const onLoadedMetadata = () => {
      if (!Number.isFinite(video.duration) || video.duration <= 0) return;
      setReady(true);

      ctx = gsap.context(() => {
        const proxy = { time: 0 };
        gsap.to(proxy, {
          time: video.duration,
          ease: "none",
          scrollTrigger: {
            trigger: document.body,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.35,
          },
          onUpdate: () => {
            if (Math.abs(video.currentTime - proxy.time) > 0.03) {
              video.currentTime = proxy.time;
            }
          },
        });
      });
    };

    const onError = () => setReady(false);

    video.addEventListener("loadedmetadata", onLoadedMetadata);
    video.addEventListener("error", onError);

    return () => {
      video.removeEventListener("loadedmetadata", onLoadedMetadata);
      video.removeEventListener("error", onError);
      ctx?.revert();
    };
  }, [videoSrc]);

  if (!videoSrc) return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 -z-[5] pointer-events-none transition-opacity duration-700 ${
        ready ? "opacity-35" : "opacity-0"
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
      <div className="absolute inset-0 bg-gradient-to-b from-[#101010]/70 via-[#101010]/45 to-[#101010]/85" />
    </div>
  );
}
