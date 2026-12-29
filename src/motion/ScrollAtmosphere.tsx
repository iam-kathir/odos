"use client";

import { useEffect, useRef, useState } from "react";

const BEAT_LABELS = [
  "01 // THE SIGNAL",
  "02 // ABOUT ODOS",
  "03 // ONGOING SERIES",
  "04 // SEVEN LENSES",
  "05 // HOW IT WORKS",
  "06 // BECOME A GUEST",
  "07 // RULES & FAQS",
  "08 // EPISODES",
  "09 // STARTUP STORIES",
  "10 // CHANNELS",
  "11 // CLOSING",
];

export function ScrollAtmosphere() {
  const orbPrimaryRef = useRef<HTMLDivElement>(null);
  const orbSecondaryRef = useRef<HTMLDivElement>(null);
  const [activeBeat, setActiveBeat] = useState(0);

  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>("[data-beat]")
    );

    const onScroll = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - doc.clientHeight;
      const pct = total > 0 ? Math.min(1, Math.max(0, window.scrollY / total)) : 0;

      if (orbPrimaryRef.current) {
        const x = 68 - pct * 44;
        const y = 16 + pct * 62;
        orbPrimaryRef.current.style.transform = `translate3d(${x}vw, ${y}vh, 0) scale(${1 + Math.sin(pct * Math.PI * 2) * 0.2})`;
      }

      if (orbSecondaryRef.current) {
        const x = 10 + pct * 52;
        const y = 76 - pct * 48;
        orbSecondaryRef.current.style.transform = `translate3d(${x}vw, ${y}vh, 0)`;
      }

      const mid = window.innerHeight * 0.42;
      for (let i = sections.length - 1; i >= 0; i--) {
        const rect = sections[i].getBoundingClientRect();
        if (rect.top <= mid) {
          setActiveBeat(i);
          break;
        }
      }
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 pointer-events-none odos-grid-bg bg-[#101010]"
      >
        <div
          ref={orbPrimaryRef}
          className="absolute -top-40 -left-40 w-[560px] h-[560px] rounded-full opacity-30 blur-[130px] will-change-transform"
          style={{
            background:
              "radial-gradient(circle, rgba(244,119,53,0.72) 0%, rgba(244,119,53,0) 70%)",
          }}
        />
        <div
          ref={orbSecondaryRef}
          className="absolute -top-32 -left-32 w-[440px] h-[440px] rounded-full opacity-20 blur-[120px] will-change-transform"
          style={{
            background:
              "radial-gradient(circle, rgba(255,155,98,0.5) 0%, rgba(16,16,16,0) 70%)",
          }}
        />
      </div>

      <div
        aria-hidden="true"
        className="hidden xl:flex fixed bottom-6 right-6 z-40 items-center gap-2.5 px-3.5 py-2 rounded-full odos-glass font-mono-tech text-[11px] tracking-[0.18em] text-[#F5F0E8]"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-[#F47735] animate-pulse" />
        <span>{BEAT_LABELS[activeBeat] ?? BEAT_LABELS[0]}</span>
      </div>
    </>
  );
}
