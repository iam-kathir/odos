"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const SignalTotemCanvas = dynamic(
  () => import("./SignalTotemCanvas").then((mod) => mod.SignalTotemCanvas),
  { ssr: false }
);

export function Hero3DWrapper() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setReducedMotion(
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );

    const onVisibility = () => {
      setTabVisible(document.visibilityState === "visible");
    };
    document.addEventListener("visibilitychange", onVisibility);

    const el = containerRef.current;
    if (!el) {
      return () => document.removeEventListener("visibilitychange", onVisibility);
    }

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.05 }
    );
    observer.observe(el);

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      observer.disconnect();
    };
  }, []);

  return (
    <div ref={containerRef} className="w-full h-full">
      {!reducedMotion ? (
        <SignalTotemCanvas paused={!inView || !tabVisible} />
      ) : (
        <div className="w-full h-full flex items-center justify-center">
          <div className="w-56 h-56 rounded-full border border-[#F47735]/35 flex items-center justify-center">
            <div className="w-36 h-36 rounded-full border border-[#F5F0E8]/15" />
          </div>
        </div>
      )}
    </div>
  );
}
