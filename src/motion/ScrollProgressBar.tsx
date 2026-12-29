"use client";

import { useEffect, useRef } from "react";

export function ScrollProgressBar() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const update = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - doc.clientHeight;
      const pct = total <= 0 ? 0 : Math.min(1, Math.max(0, window.scrollY / total));
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${pct})`;
      }
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed top-16 inset-x-0 z-40 h-[2px] bg-[#F5F0E8]/5 pointer-events-none"
    >
      <div
        ref={barRef}
        className="h-full bg-[#F47735] origin-left will-change-transform"
        style={{ transform: "scaleX(0)" }}
      />
    </div>
  );
}
